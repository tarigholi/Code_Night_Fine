import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import pkg from 'passport-jwt';
const { ExtractJwt, Strategy } = pkg;
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
secretOrKey: cfg.getOrThrow<string>('jwt.accessSecret'),
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.sub,
      roles: payload.roles ?? [],
      permissions: payload.permissions ?? [],
    };
  }
}
