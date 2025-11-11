import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Payments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post('simulate')
  @ApiOperation({ summary: 'Simulate payment for an order' })
  simulate(@Body() body: { orderId: string; success?: boolean }) {
    return this.service.simulatePayment(body.orderId, body.success ?? true);
  }
}
