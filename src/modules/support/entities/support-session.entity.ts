import { Entity, PrimaryGeneratedColumn, ManyToOne, OneToMany, Column, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { SupportMessage } from './support-message.entity';

@Entity('support_sessions')
export class SupportSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: true })
  customer: User;

  @ManyToOne(() => User, { eager: true, nullable: true })
  agent?: User;

  @OneToMany(() => SupportMessage, (m) => m.session, { cascade: true })
  messages: SupportMessage[];

  @Column({ default: 'open' })
  status: 'open' | 'closed';

  @CreateDateColumn()
  createdAt: Date;
}
