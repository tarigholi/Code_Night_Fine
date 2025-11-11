import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import jwtConfig from './config/jwt.config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './common/strategies/jwt.strategy';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CartModule } from './modules/cart/cart.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { SupportModule } from './modules/support/support.module';
import { CouponsModule } from './modules/coupons/coupons.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration, jwtConfig],
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'mysql',
        host: cfg.get('db.host'),
        port: cfg.get('db.port'),
        username: cfg.get('db.user'),
        password: cfg.get('db.pass'),
        database: cfg.get('db.name'),
        autoLoadEntities: true,
        synchronize: true, 
        charset: 'utf8mb4',
        timezone: 'Z',
        logging: ['error', 'warn'],
      }),
    }),

    PassportModule.register({ defaultStrategy: 'jwt' }),

    JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (cfg: ConfigService): Record<string, any> => ({
    secret: cfg.get<string>('jwt.accessSecret') ?? 'dev-access-secret',
    signOptions: { expiresIn: cfg.get<string>('jwt.accessExpires') ?? '15m' },
  }),
}),

    UsersModule,
    AuthModule,
    CartModule,
    RolesModule,
    PermissionsModule,
    ProductsModule,
    CategoriesModule,
    OrdersModule,
    CheckoutModule,
    PaymentsModule,
    SupportModule,
    CouponsModule,
    
    
  ],
  providers: [JwtStrategy],
})
export class AppModule {}
