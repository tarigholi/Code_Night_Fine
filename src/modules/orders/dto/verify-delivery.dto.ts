import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class VerifyDeliveryDto {
  @ApiProperty({ example: 'order-uuid-1234' })
  @IsString()
  orderId: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  otpCode: string;
}
