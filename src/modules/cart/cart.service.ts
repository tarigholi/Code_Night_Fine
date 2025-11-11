import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly repo: Repository<CartItem>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async addToCart(userId: string, dto: AddToCartDto) {
    const user = await this.users.findOne({ where: { id: userId } });
    const product = await this.products.findOne({ where: { id: dto.productId } });

    if (!product) throw new NotFoundException('Product not found');

    const existing = await this.repo.findOne({
      where: { user: { id: userId }, product: { id: dto.productId } },
    });

    if (existing) {
      existing.quantity += dto.quantity;
      existing.totalPrice = existing.quantity * Number(product.price);
      return this.repo.save(existing);
    }

    const newItem = this.repo.create({
      ...dto,
      user: user as any,
      product: product as any,
      quantity: dto.quantity,
      totalPrice: dto.quantity * Number(product.price),
    });
    return this.repo.save(newItem);
  }

  async getUserCart(userId: string) {
    const items = await this.repo.find({
      where: { user: { id: userId } },
      relations: ['product'],
    });
    const total = items.reduce((sum, item) => sum + Number(item.totalPrice), 0);
    return { items, total };
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const item = await this.repo.findOne({
      where: { id: itemId, user: { id: userId } },
      relations: ['product'],
    });
    if (!item) throw new NotFoundException('Item not found');
    item.quantity = dto.quantity;
    item.totalPrice = dto.quantity * Number(item.product.price);
    return this.repo.save(item);
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.repo.findOne({ where: { id: itemId, user: { id: userId } } });
    if (!item) throw new NotFoundException('Item not found');
    await this.repo.remove(item);
    return { message: 'Item removed' };
  }

  async clearCart(userId: string) {
    const items = await this.repo.find({ where: { user: { id: userId } } });
    await this.repo.remove(items);
    return { message: 'Cart cleared' };
  }
}
