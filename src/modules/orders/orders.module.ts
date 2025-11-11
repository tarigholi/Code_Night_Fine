import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrdersGateway } from './orders.gateway';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderOtp } from './entities/order-otp.entity';
import { OrderTicket } from './entities/order-ticket.entity';
import { OrderTicketMessage } from './entities/order-ticket-message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, OrderOtp, OrderTicket, OrderTicketMessage])],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersGateway], 
  exports: [TypeOrmModule, OrdersService, OrdersGateway], 
})
export class OrdersModule {}
