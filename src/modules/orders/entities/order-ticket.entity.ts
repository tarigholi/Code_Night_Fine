import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { Order } from './order.entity';
import { User } from '../../users/entities/user.entity';
import { OrderTicketMessage } from './order-ticket-message.entity';

@Entity('order_tickets')
export class OrderTicket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.tickets, { onDelete: 'CASCADE' }) 
  order: Order;

  @ManyToOne(() => User, { eager: true })
  user: User;

  @Column({ length: 150 })
  subject: string;

  @OneToMany(() => OrderTicketMessage, (msg) => msg.ticket, { cascade: true })
  messages: OrderTicketMessage[];

  @CreateDateColumn()
  createdAt: Date;
}
