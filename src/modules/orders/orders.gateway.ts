import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: true })
export class OrdersGateway implements 
OnGatewayInit, 
OnGatewayConnection, 
OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger = new Logger('OrdersGateway');

  afterInit() {
    this.logger.log('Orders Gateway Initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  notifyStatusChange(userId: string, orderId: string, status: string) {
    this.server.to(userId).emit('order-status-update', { orderId, status });
  }

  sendDeliveryOtp(userId: string, orderId: string, code: string) {
    this.server.to(userId).emit('order-delivery-otp', { orderId, code });
  }
}
