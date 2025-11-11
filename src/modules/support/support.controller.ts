import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupportService } from './support.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { SendMessageDto } from './dto/send-message.dto';

@ApiTags('Support')
@ApiBearerAuth('access-token')
@Controller('support')
export class SupportController {
  constructor(private readonly service: SupportService) {}

  private mockUserId = 'user-uuid-mock';
  private mockIsSupport = false;

  @Post('ticket')
  @ApiOperation({ summary: 'Create new ticket and first message' })
  createTicket(@Body() dto: CreateTicketDto) {
    return this.service.createTicket(this.mockUserId, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'List my tickets' })
  myTickets() {
    return this.service.getUserTickets(this.mockUserId);
  }

  @Post('message')
  @ApiOperation({ summary: 'Send message in ticket (real-time broadcast)' })
  sendMessage(@Body() dto: SendMessageDto) {
    return this.service.sendMessage(this.mockUserId, dto, this.mockIsSupport);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Close ticket (Support/Admin)' })
  close(@Param('id') id: string) {
    return this.service.closeTicket(id);
  }
}
