import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'oldPass123' })
  @IsString()
  oldPassword: string;

  @ApiProperty({ example: 'newPass456' })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
