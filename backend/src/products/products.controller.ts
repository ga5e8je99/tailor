import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { ProductFilterQuery, ProductsService } from './products.service';

@Controller()
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get('categories')
  getCategories() {
    return this.productsService.findAllCategories();
  }

  @Get('products')
  getProducts(@Query() query: ProductFilterQuery) {
    return this.productsService.findAllProducts(query);
  }

  @Get('products/:idOrSlug')
  getProduct(@Param('idOrSlug') idOrSlug: string) {
    return this.productsService.findOneBySlugOrId(idOrSlug);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post('products')
  createProduct(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
