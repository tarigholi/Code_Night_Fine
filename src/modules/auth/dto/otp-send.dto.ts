import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEmail } from 'class-validator';

export class OtpSendDto {
  @ApiProperty({ example: 'ali@example.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '09120000000', required: false })
  @IsOptional()
  @IsString()
  mobile?: string;
}
