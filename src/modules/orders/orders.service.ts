import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderOtp } from './entities/order-otp.entity';
import { OrdersGateway } from './orders.gateway';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly itemRepo: Repository<OrderItem>,
    @InjectRepository(OrderOtp)
    private readonly otpRepo: Repository<OrderOtp>,
    private readonly gateway: OrdersGateway,
  ) {}

  async createFromCart(
    userId: string,
    finalPrice: number,
    cartItems: { product: any; quantity: number }[],
  ) {
    const order = this.orderRepo.create({
      user: { id: userId } as any,
      totalPrice: finalPrice,
      status: OrderStatus.PENDING_PAYMENT,
      items: cartItems.map((ci) =>
        this.itemRepo.create({
          product: ci.product,
          quantity: ci.quantity,
          price: ci.product.price,
        }),
      ),
    });
    return this.orderRepo.save(order);
  }

  getUserOrders(userId: string) {
    return this.orderRepo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  getAllOrders() {
    return this.orderRepo.find({ order: { createdAt: 'DESC' } });
  }

  async getOrderDetails(orderId: string, userId: string, isAdmin: boolean) {
    const o = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!o) throw new NotFoundException('Order not found');
    if (!isAdmin && o.user.id !== userId)
      throw new ForbiddenException('Access denied');
    return o;
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    order.status = status;
    await this.orderRepo.save(order);

    this.gateway?.notifyStatusChange(order.user.id, order.id, status);

    if (status === OrderStatus.SHIPPED) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const otp = this.otpRepo.create({
        order,
        code,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), 
        verified: false,
      });
      await this.otpRepo.save(otp);
      this.gateway?.sendDeliveryOtp(order.user.id, order.id, code);
    }

    return { orderId: order.id, status: order.status };
  }

  async verifyDelivery(orderId: string, otpCode: string) {
    const otp = await this.otpRepo.findOne({
      where: { order: { id: orderId }, code: otpCode },
      relations: ['order', 'order.user'],
    });

    if (!otp) throw new BadRequestException('Invalid delivery code');
    if (otp.verified) throw new BadRequestException('Code already used');
    if (otp.expiresAt && otp.expiresAt < new Date())
      throw new ForbiddenException('Delivery code expired');

    otp.verified = true;
    otp.order.status = OrderStatus.DELIVERED;

    await this.otpRepo.save(otp);
    await this.orderRepo.save(otp.order);

    this.gateway?.notifyStatusChange(
      otp.order.user.id,
      orderId,
      OrderStatus.DELIVERED,
    );

    return { message: 'Delivery confirmed', orderId, status: 'delivered' };
  }
}
