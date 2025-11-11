import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { Product } from './entities/product.entity';
import { Category } from '../categories/entities/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
  ) {}

  async create(dto: CreateProductDto) {
    const category = dto.categoryId
      ? await this.categories.findOne({ where: { id: dto.categoryId } })
      : null;
    const product = this.repo.create({ ...dto, category: category as any });
    return this.repo.save(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    if (dto.categoryId) {
      const category = await this.categories.findOne({ where: { id: dto.categoryId } });
      if (!category) throw new NotFoundException('Category not found');
      product.category = category;
    }

    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: string) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    await this.repo.remove(product);
    return { message: 'Product deleted' };
  }

  async findAll(filters: any) {
    const where: any = {};
    if (filters.name) where.title = Like(`%${filters.name}%`);
    if (filters.categoryId) where.category = { id: filters.categoryId };
    if (filters.minPrice && filters.maxPrice)
      where.price = Between(filters.minPrice, filters.maxPrice);

    return this.repo.find({ where, relations: ['category'] });
  }

  async findOne(id: string) {
    const product = await this.repo.findOne({ where: { id }, relations: ['category'] });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
}
