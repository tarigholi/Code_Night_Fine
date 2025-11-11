import { Controller, Get, Patch, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import { VerifyDeliveryDto } from './dto/verify-delivery.dto';

@ApiTags('Orders')
@ApiBearerAuth('access-token')
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  private mockUserId = 'user-uuid-mock';
  private mockIsAdmin = false;

  @Get('my')
  @ApiOperation({ summary: 'Get current user orders' })
  myOrders() {
    return this.service.getUserOrders(this.mockUserId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details' })
  orderDetails(@Param('id') id: string) {
    return this.service.getOrderDetails(id, this.mockUserId, this.mockIsAdmin);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders (Admin)' })
  allOrders() {
    if (!this.mockIsAdmin) return { message: 'Admin only (will be protected in security phase)' };
    return this.service.getAllOrders();
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update status (Admin): pending|processing|shipped|delivered|cancelled' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    if (!this.mockIsAdmin) return { message: 'Admin only (will be protected in security phase)' };
    return this.service.updateStatus(id, dto.status);
  }

  @Post('verify-delivery')
  @ApiOperation({ summary: 'Verify delivery by OTP (Customer)' })
  verifyDelivery(@Body() dto: VerifyDeliveryDto) {
    return this.service.verifyDelivery(dto.orderId, dto.otpCode);
  }
}
