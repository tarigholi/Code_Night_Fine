import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    @InjectRepository(Permission) private permRepo: Repository<Permission>,
  ) {}

  async create(dto: CreateRoleDto) {
    const role = this.roleRepo.create({
      name: dto.name,
      description: dto.description,
    });

    if (dto.permissions?.length) {
      const perms = await this.permRepo.find({ where: { name: In(dto.permissions) } });
      role.permissions = perms;
    }

    return this.roleRepo.save(role);
  }

  findAll() {
    return this.roleRepo.find();
  }

  async attachPermissions(roleName: string, permissions: string[]) {
    const role = await this.roleRepo.findOne({ where: { name: roleName }, relations: ['permissions'] });
    if (!role) throw new NotFoundException('Role not found');
    const perms = await this.permRepo.find({ where: { name: In(permissions) } });
    role.permissions = [...new Set([...role.permissions, ...perms])];
    return this.roleRepo.save(role);
  }
}
