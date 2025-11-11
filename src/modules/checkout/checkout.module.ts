import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckoutService } from './checkout.service';
import { CheckoutController } from './checkout.controller';
import { CartItem } from '../cart/entities/cart.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Payment } from '../payments/entities/payment.entity';
import { User } from '../users/entities/user.entity';
import { CouponsModule } from '../coupons/coupons.module'; // 👈 اضافه شد

@Module({
  imports: [
    TypeOrmModule.forFeature([CartItem, Order, OrderItem, Payment, User]),
    CouponsModule, 
  ],
  providers: [CheckoutService],
  controllers: [CheckoutController],
})
export class CheckoutModule {}
