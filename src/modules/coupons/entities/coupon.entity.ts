import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountValue: number; 

  @Column({ type: 'float', nullable: true })
  discountPercent: number; 

  @Column({ default: 1 })
  maxUsage: number; 

  @Column({ default: 0 })
  usedCount: number; 

  @Column({ nullable: true })
  minOrderAmount: number; 

  @Column({ type: 'datetime', nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
