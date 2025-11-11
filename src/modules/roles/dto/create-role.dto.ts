import { IsString, Length, IsOptional, IsArray } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @Length(3, 50)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  permissions?: string[];
}
