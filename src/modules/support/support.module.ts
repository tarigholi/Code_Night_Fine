import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { Message } from './entities/message.entity';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';
import { SupportGateway } from './support.gateway';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket, Message])],
  controllers: [SupportController],
  providers: [SupportService, SupportGateway],
  exports: [SupportGateway, SupportService],
})
export class SupportModule {}
