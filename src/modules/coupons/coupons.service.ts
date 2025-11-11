import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Coupon } from './entities/coupon.entity';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon) private readonly couponsRepo: Repository<Coupon>,
  ) {}

  async create(dto: any) {
    const exist = await this.couponsRepo.findOne({ where: { code: dto.code } });
    if (exist) throw new BadRequestException('Coupon already exists');
    const coupon = this.couponsRepo.create(dto);
    return this.couponsRepo.save(coupon);
  }

  async findAll() {
    return this.couponsRepo.find();
  }

  async findOne(id: string) {
    const coupon = await this.couponsRepo.findOne({ where: { id } });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async update(id: string, dto: any) {
    const coupon = await this.findOne(id);
    Object.assign(coupon, dto);
    return this.couponsRepo.save(coupon);
  }

  async remove(id: string) {
    const coupon = await this.findOne(id);
    await this.couponsRepo.remove(coupon);
    return { message: 'Coupon deleted' };
  }

  async validateCoupon(code: string, orderTotal: number) {
    const coupon = await this.couponsRepo.findOne({ where: { code, active: true } });
    if (!coupon) throw new BadRequestException('Invalid coupon');
    if (coupon.expiresAt && coupon.expiresAt < new Date())
      throw new BadRequestException('Coupon expired');
    if (coupon.usedCount >= coupon.maxUsage)
      throw new BadRequestException('Coupon usage limit reached');
    if (coupon.minOrderAmount && orderTotal < coupon.minOrderAmount)
      throw new BadRequestException(`Minimum order ${coupon.minOrderAmount} required`);

    let discount = 0;
    if (coupon.discountValue) discount = coupon.discountValue;
    else if (coupon.discountPercent)
      discount = (orderTotal * coupon.discountPercent) / 100;

    return { coupon, discount };
  }

  async incrementUsage(id: string) {
    await this.couponsRepo.increment({ id }, 'usedCount', 1);
  }
}
