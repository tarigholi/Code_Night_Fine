import { IsString, IsNumber, IsOptional, IsUUID, IsArray, Length, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @Length(3, 150)
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsNumber()
  @Min(0)
  stock: number;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsArray()
  images?: string[];
}
