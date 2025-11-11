import { IsOptional, IsEmail, IsString, Length } from 'class-validator';
export class ForgotDto { @IsOptional() @IsEmail() email?: string; @IsOptional() @Length(10,15) mobile?: string; }
export class ResetDto {
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @Length(10,15) mobile?: string;
  @IsString() @Length(6,6) code: string;
  @IsString() @Length(8,32) newPassword: string;
}
