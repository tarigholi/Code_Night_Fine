import { IsString, IsOptional } from 'class-validator';

export class CheckoutDto {
  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsOptional()
  @IsString()
  paymentMethod?: 'MOCK_GATEWAY' | 'STRIPE' | 'PAYPAL';
}
