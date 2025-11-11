import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckoutDto } from './dto/checkout.dto';
import { CartItem } from '../cart/entities/cart.entity';
import { Order, OrderStatus } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Payment } from '../payments/entities/payment.entity';
import { User } from '../users/entities/user.entity';
import { CouponsService } from '../coupons/coupons.service'; // 👈 اضافه شد

@Injectable()
export class CheckoutService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,

    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,

    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly couponsService: CouponsService, 
  ) {}

  async checkout(userId: string, dto: CheckoutDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    const cartItems = await this.cartRepo.find({
      where: { user: { id: userId } },
      relations: ['product'],
    });
    if (!cartItems.length) throw new BadRequestException('Cart is empty');

    const totalPrice = cartItems.reduce(
      (sum, i) => sum + Number(i.product.price) * i.quantity,
      0,
    );

    let discount = 0;
    if (dto.couponCode) {
      try {
        const { coupon, discount: d } = await this.couponsService.validateCoupon(
          dto.couponCode,
          totalPrice,
        );
        discount = d;
        await this.couponsService.incrementUsage(coupon.id);
      } catch (err) {
        throw new BadRequestException(`Coupon invalid: ${err.message}`);
      }
    }

    const finalAmount = Math.max(totalPrice - discount, 0);

    const order = this.orderRepo.create({
      user: user as any,
      totalPrice: finalAmount,
      status: OrderStatus.PENDING_PAYMENT,
      items: cartItems.map((i) =>
        this.orderItemRepo.create({
          product: i.product as any,
          quantity: i.quantity,
          price: i.product.price,
        }),
      ),
    });
    await this.orderRepo.save(order);

    const payment = this.paymentRepo.create({
      order: order as any,
      amount: finalAmount,
      status: 'SUCCESS',
      transactionId: `TXN-${Date.now()}`,
    });
    await this.paymentRepo.save(payment);

    await this.cartRepo.remove(cartItems);

    return {
      message: 'Order placed successfully',
      orderId: order.id,
      paymentStatus: payment.status,
      discountApplied: discount,
      finalAmount,
    };
  }
}
