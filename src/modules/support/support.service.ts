import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { Message } from './entities/message.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { SupportGateway } from './support.gateway';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(Ticket) private readonly ticketRepo: Repository<Ticket>,
    @InjectRepository(Message) private readonly msgRepo: Repository<Message>,
    private readonly supportWs: SupportGateway,
  ) {}

  async createTicket(userId: string, dto: CreateTicketDto) {
    const ticket = this.ticketRepo.create({
      user: { id: userId } as any,
      order: dto.orderId ? ({ id: dto.orderId } as any) : null,
      subject: dto.subject,
      status: 'open',
      messages: [
        this.msgRepo.create({
          sender: { id: userId } as any,
          content: dto.initialMessage,
          isSupportReply: false,
        }),
      ],
    });
    const saved = await this.ticketRepo.save(ticket);

    this.supportWs.notifyUser('support', {
      type: 'ticket_created',
      ticketId: saved.id,
      subject: saved.subject,
    });

    return saved;
  }

  async getUserTickets(userId: string) {
    return this.ticketRepo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async getTicket(ticketId: string, userId: string, isSupport: boolean) {
    const t = await this.ticketRepo.findOne({ where: { id: ticketId } });
    if (!t) throw new NotFoundException('Ticket not found');
    if (!isSupport && t.user.id !== userId) throw new ForbiddenException();
    return t;
  }

  async sendMessage(userId: string, dto: SendMessageDto, isSupport: boolean) {
    const t = await this.ticketRepo.findOne({ where: { id: dto.ticketId }, relations: ['user'] });
    if (!t) throw new NotFoundException('Ticket not found');
    if (!isSupport && t.user.id !== userId) throw new ForbiddenException();

    const msg = this.msgRepo.create({
      ticket: t,
      sender: { id: userId } as any,
      content: dto.content,
      isSupportReply: isSupport,
    });
    const saved = await this.msgRepo.save(msg);

    this.supportWs.emitNewMessage(t.id, {
      id: saved.id,
      content: saved.content,
      senderId: userId,
      isSupportReply: isSupport,
      createdAt: saved.createdAt,
    });

    const targetUserId = isSupport ? t.user.id : 'support';
    this.supportWs.notifyUser(targetUserId, {
      type: 'support_message',
      ticketId: t.id,
      preview: dto.content.slice(0, 80),
    });

    return saved;
  }

  async closeTicket(ticketId: string) {
    const t = await this.ticketRepo.findOne({ where: { id: ticketId } });
    if (!t) throw new NotFoundException('Ticket not found');
    t.status = 'closed';
    await this.ticketRepo.save(t);

    this.supportWs.emitNewMessage(ticketId, { type: 'ticket_closed', ticketId });

    return { message: 'Ticket closed' };
  }
}
