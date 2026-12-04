import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product, ProductColorVariant } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { QuickViewService } from '../../core/services/quick-view.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article
      class="p-card"
      [attr.data-aos]="aosAnimation"
      [attr.data-aos-delay]="aosDelay"
    >
      <div class="p-media">
        <a
          [routerLink]="['/product', product.slug]"
          [queryParams]="activeVariant() ? { color: activeVariant()!.name } : null"
          class="p-img-link"
        >
          <img
            [src]="currentImageUrl()"
            [alt]="product.name + ' - ' + currentColorName()"
            [class.swapping]="swapping()"
            loading="lazy"
          />
        </a>

        <div class="p-badges">
          @if (discountPct > 0) {
            <span class="badge badge-gold">−{{ discountPct }}%</span>
          }
          @if (product.isWedding) {
            <span class="badge badge-dark">WEDDING</span>
          }
        </div>

        <div class="p-float-actions">
          <button
            type="button"
            class="float-btn"
            [class.liked]="wishlist.isSaved(product.id)"
            (click)="wishlist.toggle(product)"
            title="Save to Wishlist"
          >
            <i [class]="wishlist.isSaved(product.id) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
          </button>
          <button
            type="button"
            class="float-btn"
            (click)="quickView.open(product)"
            title="Quick View"
          >
            <i class="fa-regular fa-eye"></i>
          </button>
        </div>

        <button type="button" class="quick-add-ribbon" (click)="quickAdd()">
          <i class="fa-solid fa-bag-shopping"></i> Quick Add · {{ currentColorName() }}
        </button>
      </div>

      <div class="p-body">
        <div class="p-meta">{{ product.category?.name || 'Bespoke' }} · {{ product.fabric }}</div>

        <a
          [routerLink]="['/product', product.slug]"
          [queryParams]="activeVariant() ? { color: activeVariant()!.name } : null"
          class="p-title"
        >
          {{ product.name }}
        </a>

        <!-- Interactive Color Swatches -->
        @if (variants().length > 0) {
          <div class="color-picker-row">
            <div class="swatch-dots">
              @for (v of variants(); track v.name) {
                <button
                  type="button"
                  class="swatch-btn"
                  [class.selected]="activeVariant()?.name === v.name"
                  [title]="v.name"
                  [attr.aria-label]="'Select color ' + v.name"
                  (click)="selectVariant(v, $event)"
                >
                  <span class="swatch-fill" [style.background]="v.hex"></span>
                </button>
              }
            </div>
            <span class="active-color-name">{{ currentColorName() }}</span>
          </div>
        }

        <div class="p-price-row">
          @if (product.salePrice && product.salePrice < product.price) {
            <span class="p-price">{{ product.salePrice | number }} EGP</span>
            <span class="p-old-price">{{ product.price | number }} EGP</span>
          } @else {
            <span class="p-price">{{ product.price | number }} EGP</span>
          }
        </div>

        <div class="p-mobile-actions">
          <button class="btn btn-primary btn-sm" style="flex: 1;" (click)="quickAdd()">
            <i class="fa-solid fa-bag-shopping"></i> Add
          </button>
          <a
            [routerLink]="['/product', product.slug]"
            [queryParams]="activeVariant() ? { color: activeVariant()!.name } : null"
            class="btn btn-ghost btn-sm"
          >
            Customize
          </a>
        </div>
      </div>
    </article>
  `,
  styles: `
    .p-card {
      background: #fff;
      border-radius: var(--radius-md);
      overflow: hidden;
      border: 1px solid var(--border-subtle);
      display: flex;
      flex-direction: column;
      transition: transform 0.35s var(--ease-luxury), box-shadow 0.35s var(--ease-luxury),
        border-color 0.25s ease;
      height: 100%;
    }
    .p-card:hover {
      transform: translateY(-7px);
      box-shadow: var(--shadow-md);
      border-color: rgba(130, 99, 0, 0.32);
    }
    .p-media {
      position: relative;
      aspect-ratio: 4 / 5;
      overflow: hidden;
      background: var(--surface-alt);
    }
    .p-img-link {
      display: block;
      width: 100%;
      height: 100%;
    }
    .p-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.65s var(--ease-luxury), opacity 0.22s ease;
    }
    .p-media img.swapping {
      opacity: 0.45;
    }
    .p-card:hover .p-media img {
      transform: scale(1.06);
    }
    .p-badges {
      position: absolute;
      top: 0.75rem;
      left: 0.75rem;
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
      z-index: 2;
    }
    .p-float-actions {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      z-index: 3;
      opacity: 0;
      transform: translateX(10px);
      transition: all 0.28s var(--ease-luxury);
    }
    .p-card:hover .p-float-actions,
    .p-float-actions:focus-within {
      opacity: 1;
      transform: translateX(0);
    }
    .float-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.94);
      color: var(--brand-charcoal);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
      transition: all 0.2s ease;
    }
    .float-btn:hover {
      background: var(--brand-gold);
      color: #fff;
      transform: scale(1.08);
    }
    .float-btn.liked {
      color: #e11d48;
      opacity: 1;
    }
    .quick-add-ribbon {
      position: absolute;
      left: 0.75rem;
      right: 0.75rem;
      bottom: 0.75rem;
      padding: 0.65rem 0.9rem;
      border-radius: 10px;
      border: none;
      background: rgba(22, 20, 18, 0.9);
      backdrop-filter: blur(8px);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      cursor: pointer;
      opacity: 0;
      transform: translateY(14px);
      transition: all 0.3s var(--ease-luxury);
      z-index: 3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .p-card:hover .quick-add-ribbon {
      opacity: 1;
      transform: translateY(0);
    }
    .quick-add-ribbon:hover {
      background: var(--brand-gold);
    }
    .p-body {
      padding: 1rem 1.05rem 1.15rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .p-meta {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .p-title {
      font-weight: 600;
      font-size: 0.99rem;
      margin-top: 0.28rem;
      color: var(--brand-charcoal);
      line-height: 1.35;
    }
    .p-title:hover {
      color: var(--brand-gold);
    }
    .color-picker-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.65rem;
    }
    .swatch-dots {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .swatch-btn {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      padding: 2px;
      border: 1.5px solid transparent;
      background: #fff;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .swatch-btn:hover {
      transform: scale(1.16);
      border-color: rgba(130, 99, 0, 0.5);
    }
    .swatch-btn.selected {
      border-color: var(--brand-gold);
      box-shadow: 0 0 0 2px rgba(130, 99, 0, 0.16);
      transform: scale(1.12);
    }
    .swatch-fill {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.14);
    }
    .active-color-name {
      font-size: 0.73rem;
      color: var(--text-muted);
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .p-price-row {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.65rem;
    }
    .p-price {
      font-weight: 700;
      color: var(--brand-gold);
      font-size: 1.04rem;
    }
    .p-old-price {
      font-size: 0.8rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }
    .p-mobile-actions {
      display: flex;
      gap: 0.45rem;
      margin-top: 0.85rem;
    }
    @media (hover: none) {
      .p-float-actions {
        opacity: 1;
        transform: none;
      }
      .quick-add-ribbon {
        display: none;
      }
    }
  `,
})
export class ProductCardComponent implements OnChanges {
  @Input({ required: true }) product!: Product;
  @Input() aosAnimation = 'fade-up';
  @Input() aosDelay = 0;

  private cart = inject(CartService);
  wishlist = inject(WishlistService);
  quickView = inject(QuickViewService);

  variants = signal<ProductColorVariant[]>([]);
  activeVariant = signal<ProductColorVariant | null>(null);
  swapping = signal(false);

  ngOnChanges() {
    const list = this.product?.colorVariants ?? [];
    this.variants.set(list);
    this.activeVariant.set(list[0] ?? null);
  }

  currentImageUrl(): string {
    return this.activeVariant()?.imageUrl || this.product.imageUrl;
  }

  currentColorName(): string {
    return (
      this.activeVariant()?.name || this.product.colors?.[0] || 'Default'
    );
  }

  selectVariant(variant: ProductColorVariant, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.activeVariant()?.name === variant.name) return;
    this.swapping.set(true);
    this.activeVariant.set(variant);
    setTimeout(() => this.swapping.set(false), 180);
  }

  get discountPct(): number {
    if (!this.product.salePrice || this.product.salePrice >= this.product.price) {
      return 0;
    }
    return Math.round(
      ((this.product.price - this.product.salePrice) / this.product.price) * 100,
    );
  }

  quickAdd() {
    this.cart.addToCart(
      this.product,
      1,
      this.product.sizes?.[0] || 'L',
      this.currentColorName(),
      undefined,
      this.currentImageUrl(),
    );
  }
}
