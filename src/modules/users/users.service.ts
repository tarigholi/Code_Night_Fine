import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.usersRepo.find();
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(id: string, dto: any) {
    const user = await this.findById(id);
    Object.assign(user, dto);
    await this.usersRepo.save(user);
    return { message: 'Profile updated successfully' };
  }

  async changePassword(id: string, dto: { oldPassword: string; newPassword: string }) {
    const user = await this.usersRepo.findOne({
      where: { id },
      select: ['id', 'passwordHash'],
    });
    if (!user) throw new NotFoundException('User not found');

    const match = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!match) throw new BadRequestException('Old password is incorrect');

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.usersRepo.save(user);
    return { message: 'Password changed successfully' };
  }

  async delete(id: string) {
    const user = await this.findById(id);
    await this.usersRepo.remove(user);
    return { message: 'User deleted' };
  }
}
