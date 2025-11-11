import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
  OneToMany,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';
import { CartItem } from '../../cart/entities/cart.entity';
import { Order } from '../../orders/entities/order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  firstName: string;

  @Column({ length: 50 })
  lastName: string;

  @Column({ unique: true, nullable: true })
  email?: string;

  @Column({ unique: true, nullable: true })
  mobile?: string;

  @Column({ nullable: true })
  nationalId?: string;

  @Column({ select: false })
  passwordHash: string;

  @ManyToMany(() => Role, { eager: true })
  @JoinTable()
  roles: Role[];

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => CartItem, (cart) => cart.user, { cascade: true })
  cart: CartItem[];

  @OneToMany(() => Order, (order) => order.user, { cascade: true })
  orders: Order[];
}
