import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Order } from '../../orders/entities/order.entity';
import { Message } from './message.entity';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => User, { eager: true }) user: User;

  @ManyToOne(() => Order, { nullable: true, eager: true }) order?: Order;

  @Column({ length: 200 }) subject: string;

  @Column({ default: 'open' }) status: 'open' | 'closed';

  @OneToMany(() => Message, (m) => m.ticket, { cascade: true })
  messages: Message[];

  @CreateDateColumn() createdAt: Date;
}
