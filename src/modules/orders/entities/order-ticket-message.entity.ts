import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn } from 'typeorm';
import { OrderTicket } from './order-ticket.entity';
import { User } from '../../users/entities/user.entity';

@Entity('order_ticket_messages')
export class OrderTicketMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => OrderTicket, (t) => t.messages, { onDelete: 'CASCADE' })
  ticket: OrderTicket;

  @ManyToOne(() => User, { eager: true })
  sender: User;

  @Column('text')
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}
