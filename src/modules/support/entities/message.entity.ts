import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Ticket } from './ticket.entity';
import { User } from '../../users/entities/user.entity';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Ticket, (t) => t.messages, { onDelete: 'CASCADE' })
  ticket: Ticket;

  @ManyToOne(() => User, { eager: true })
  sender: User;

  @Column('text') content: string;

  @Column({ default: false }) isSupportReply: boolean;

  @CreateDateColumn() createdAt: Date;
}
