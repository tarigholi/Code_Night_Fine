import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ example: 'مشکل در سفارش' })
  @IsString() subject: string;

  @ApiProperty({ example: ' وضعیت ارسال نامشخصه' })
  @IsString() initialMessage: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString()
  orderId?: string;
}
