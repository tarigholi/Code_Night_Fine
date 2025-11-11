import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { User } from '../../users/entities/user.entity';
@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(()=>User, { eager:true }) user: User;
  @ManyToOne(()=>Product, { eager:true }) product: Product;
  @Column({ default: 1 }) quantity: number;
}
