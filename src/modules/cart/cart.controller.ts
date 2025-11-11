import { Controller, Post, Get, Patch, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@ApiTags('Cart')
@ApiBearerAuth('access-token')
@Controller('cart')
export class CartController {
  constructor(private readonly service: CartService) {}

  private mockUserId = 'user-uuid-mock'; 
  @Post()
  @ApiOperation({ summary: 'Add item to cart' })
  addToCart(@Body() dto: AddToCartDto) {
    return this.service.addToCart(this.mockUserId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user cart and total price' })
  getCart() {
    return this.service.getUserCart(this.mockUserId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update item quantity' })
  updateItem(@Param('id') id: string, @Body() dto: UpdateCartItemDto) {
    return this.service.updateItem(this.mockUserId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove item from cart' })
  removeItem(@Param('id') id: string) {
    return this.service.removeItem(this.mockUserId, id);
  }

  @Delete()
  @ApiOperation({ summary: 'Clear all cart items' })
  clear() {
    return this.service.clearCart(this.mockUserId);
  }
}
