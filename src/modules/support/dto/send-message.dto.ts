import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SendMessageDto {
  @ApiProperty() @IsString()
  ticketId: string;

  @ApiProperty() @IsString()
  content: string;
}
