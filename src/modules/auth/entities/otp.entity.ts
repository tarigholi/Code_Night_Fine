import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('otps')
export class Otp {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => User, { nullable: true })
  user?: User;

  @Column({ nullable: true }) email?: string;
  @Column({ nullable: true }) mobile?: string;

  @Column() code: string;
  @Column({ type: 'timestamp', nullable: true }) expiresAt: Date;
  @Column({ default: false }) used: boolean;

  @CreateDateColumn() createdAt: Date;
}
