import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission) private repo: Repository<Permission>,
  ) {}

  async create(dto: CreatePermissionDto) {
    const exists = await this.repo.findOne({ where: { name: dto.name } });
    if (exists) throw new BadRequestException('Permission already exists');
    const perm = this.repo.create(dto);
    return this.repo.save(perm);
  }

  findAll() {
    return this.repo.find();
  }
}
