import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

export interface ProductFilterQuery {
  search?: string;
  categories?: string;
  fabrics?: string;
  featured?: string;
  wedding?: string;
  sort?: string;
  includeInactive?: string;
}

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAllCategories() {
    return this.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  }

  async findAllProducts(query: ProductFilterQuery) {
    const where: Prisma.ProductWhereInput = {};

    if (query.includeInactive !== 'true') {
      where.isActive = true;
    }

    if (query.featured === 'true') {
      where.isFeatured = true;
    }

    if (query.wedding === 'true') {
      where.isWedding = true;
    }

    if (query.categories) {
      const slugs = query.categories
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (slugs.length > 0) {
        where.category = { slug: { in: slugs } };
      }
    }

    if (query.fabrics) {
      const fabrics = query.fabrics
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (fabrics.length > 0) {
        where.fabric = { in: fabrics, mode: 'insensitive' };
      }
    }

    if (query.search && query.search.trim().length > 0) {
      const q = query.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { fabric: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sort === 'price-asc') {
      orderBy = { price: 'asc' };
    } else if (query.sort === 'price-desc') {
      orderBy = { price: 'desc' };
    } else if (query.sort === 'name') {
      orderBy = { name: 'asc' };
    }

    return this.prisma.product.findMany({
      where,
      include: { category: true },
      orderBy,
    });
  }

  async findOneBySlugOrId(idOrSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: { category: true },
    });
    if (!product) {
      throw new NotFoundException('المنتج غير موجود');
    }
    return product;
  }

  async create(dto: CreateProductDto) {
    const baseSlug = this.slugify(dto.name);
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    return this.prisma.product.create({
      data: {
        name: dto.name,
        slug: uniqueSlug,
        description: dto.description,
        price: dto.price,
        salePrice: dto.salePrice,
        imageUrl: dto.imageUrl,
        gallery: dto.gallery ?? [dto.imageUrl],
        fabric: dto.fabric,
        pattern: dto.pattern ?? 'Solid',
        sizes: dto.sizes ?? ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
        colors: dto.colors ?? ['Black', 'Navy', 'Charcoal'],
        colorVariants: dto.colorVariants ?? undefined,
        stock: dto.stock ?? 25,
        isFeatured: dto.isFeatured ?? false,
        isWedding: dto.isWedding ?? false,
        isActive: dto.isActive ?? true,
        categoryId: dto.categoryId,
      },
      include: { category: true },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOneBySlugOrId(id);
    return this.prisma.product.update({
      where: { id },
      data: dto,
      include: { category: true },
    });
  }

  async remove(id: string) {
    await this.findOneBySlugOrId(id);
    return this.prisma.product.delete({ where: { id } });
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
