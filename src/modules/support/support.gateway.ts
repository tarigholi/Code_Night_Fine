import {
  WebSocketGateway, WebSocketServer, OnGatewayConnection,
  ConnectedSocket, SubscribeMessage, MessageBody
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';

@WebSocketGateway({ cors: { origin: '*'}, namespace: '/support' })
export class SupportGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;

  private getUserIdFromClient(client: Socket): string {
    const token = client.handshake.auth?.token as string | undefined;
    if (token) {
      try {
        const decoded: any = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'dev-access-secret');
        return decoded?.sub ?? client.id;
      } catch {
      }
    }
    return client.handshake.auth?.userId || client.id;
  }

  handleConnection(client: Socket) {
    const userId = this.getUserIdFromClient(client);
    client.join(`user-${userId}`); 
    client.emit('connected', { userId, ns: '/support' });
  }

  @SubscribeMessage('join_ticket')
  joinTicket(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { ticketId: string },
  ) {
    const room = `ticket-${data.ticketId}`;
    client.join(room);
    client.emit('joined_ticket', { room });
  }

  @SubscribeMessage('typing')
  typing(
    @MessageBody() data: { ticketId: string; user: string; typing: boolean },
  ) {
    this.server.to(`ticket-${data.ticketId}`).emit('typing', data);
  }

  emitNewMessage(ticketId: string, payload: any) {
    this.server.to(`ticket-${ticketId}`).emit('new_message', payload);
  }

  notifyUser(userId: string, payload: any) {
    this.server.to(`user-${userId}`).emit('support_notify', payload);
  }
}
