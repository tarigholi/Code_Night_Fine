import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Otp } from './entities/otp.entity';
import { Role } from '../roles/entities/role.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Otp) private readonly otps: Repository<Otp>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: any) {
    if (!dto) throw new BadRequestException('No registration data received');

    const where: any[] = [];
    if (dto.email) where.push({ email: dto.email });
    if (dto.mobile) where.push({ mobile: dto.mobile });

    const exist = where.length ? await this.users.findOne({ where }) : null;
    if (exist) throw new BadRequestException('User already exists');

    const passwordHash = await bcrypt.hash(dto.password, 10);

    // نقش Customer (اگر نباشد ساخته می‌شود)
    let customerRole = await this.roles.findOne({ where: { name: 'Customer' } });
    if (!customerRole) {
      customerRole = this.roles.create({ name: 'Customer' });
      await this.roles.save(customerRole);
    }

    const user = this.users.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      mobile: dto.mobile,
      passwordHash,
      roles: [customerRole],
      isActive: true,
    });

    await this.users.save(user);
    return { message: 'Registration successful', userId: user.id };
  }

  async login(dto: any) {
    const user = await this.users.findOne({
      where: [{ email: dto.email }, { mobile: dto.mobile }],
      select: ['id', 'email', 'mobile', 'passwordHash'],
    });

    if (!user) throw new UnauthorizedException('User not found');
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    return this.tokens(user.id);
  }

  private async tokens(userId: string) {
  const full = await this.users.findOne({
    where: { id: userId },
    relations: ['roles', 'roles.permissions'],
  });

  const roles = (full?.roles ?? []).map((r: any) => r.name);
  const permissions = (full?.roles ?? []).flatMap((r: any) =>
    (r.permissions ?? []).map((p: any) => p.name),
  );

  const payload = { sub: userId, roles, permissions };

  const accessOpts: JwtSignOptions = {
    secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    expiresIn: this.config.getOrThrow<string>('JWT_ACCESS_EXPIRES') as JwtSignOptions['expiresIn'],
  };

  const refreshOpts: JwtSignOptions = {
    secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
    expiresIn: this.config.getOrThrow<string>('JWT_REFRESH_EXPIRES') as JwtSignOptions['expiresIn'],
  };

  const accessToken = await this.jwt.signAsync(payload, accessOpts);
  const refreshToken = await this.jwt.signAsync({ sub: userId }, refreshOpts);

  return { accessToken, refreshToken };
}


  async sendOtp(target: { email?: string; mobile?: string }) {
    const { email, mobile } = target;
    if (!email && !mobile)
      throw new BadRequestException('Email or mobile is required');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const otp = this.otps.create({ email, mobile, code, expiresAt, used: false });
    await this.otps.save(otp);

    console.log(`🔐 OTP for ${email || mobile}: ${code}`);

    return { message: 'OTP sent successfully', expiresAt };
  }

  async verifyOtp({
    email,
    mobile,
    code,
  }: {
    email?: string;
    mobile?: string;
    code: string;
  }) {
    const otp = await this.otps.findOne({
      where: [{ email, code }, { mobile, code }],
    });

    if (!otp) throw new BadRequestException('Invalid OTP');
    if (otp.used) throw new BadRequestException('OTP already used');
    if (otp.expiresAt && otp.expiresAt < new Date())
      throw new BadRequestException('OTP expired');

    let user = await this.users.findOne({ where: [{ email }, { mobile }] });
    if (!user) {
      let customerRole = await this.roles.findOne({ where: { name: 'Customer' } });
      if (!customerRole) {
        customerRole = this.roles.create({ name: 'Customer' });
        await this.roles.save(customerRole);
      }

      user = this.users.create({
        firstName: 'User',
        lastName: 'OTP',
        email,
        mobile,
        passwordHash: await bcrypt.hash(Math.random().toString(36), 10),
        roles: [customerRole],
      });
      await this.users.save(user);
    }

    otp.used = true;
    await this.otps.save(otp);

    return this.tokens(user.id);
  }

  async forgot(dto: { email?: string; mobile?: string }) {
    return this.sendOtp(dto);
  }

  async reset({
    email,
    mobile,
    code,
    newPassword,
  }: {
    email?: string;
    mobile?: string;
    code: string;
    newPassword: string;
  }) {
    const otp = await this.otps.findOne({ where: [{ email, code }, { mobile, code }] });
    if (!otp || otp.used || (otp.expiresAt && otp.expiresAt < new Date()))
      throw new BadRequestException('Invalid or expired code');

    const user = await this.users.findOne({ where: [{ email }, { mobile }] });
    if (!user) throw new BadRequestException('User not found');

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    otp.used = true;
    await Promise.all([this.users.save(user), this.otps.save(otp)]);

    return { message: 'Password reset successfully' };
  }

  async refresh(token: string) {
    try {
      const decoded: any = await this.jwt.verifyAsync(token, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
      return this.tokens(decoded.sub);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
