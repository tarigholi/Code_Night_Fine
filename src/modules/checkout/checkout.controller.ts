import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CheckoutService } from './checkout.service';
import { CheckoutDto } from './dto/checkout.dto';

@ApiTags('Checkout')
@ApiBearerAuth('access-token')
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly service: CheckoutService) {}

  private mockUserId = 'user-uuid-mock'; 

  @Post()
  @ApiOperation({ summary: 'Complete checkout and payment' })
  checkout(@Body() dto: CheckoutDto) {
    return this.service.checkout(this.mockUserId, dto);
  }
}
