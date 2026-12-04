import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Product, ProductColorVariant } from '../../core/models/models';
import { CartService } from '../../core/services/cart.service';
import { QuickViewService } from '../../core/services/quick-view.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    @if (qv.product(); as p) {
      <div class="qv-backdrop" (click)="qv.close()">
        <div class="qv-dialog" (click)="$event.stopPropagation()">
          <button class="qv-close" (click)="qv.close()" aria-label="Close quick view">
            <i class="fa-solid fa-xmark"></i>
          </button>

          <div class="qv-grid">
            <div class="qv-media">
              <img
                [src]="selectedImageUrl()"
                [alt]="p.name + ' - ' + selectedColor"
                [class.swapping]="swapping()"
              />
              <div class="qv-tags">
                @if (p.salePrice && p.salePrice < p.price) {
                  <span class="badge badge-gold">
                    −{{ discountPct(p) }}% OFF
                  </span>
                }
                @if (p.isWedding) {
                  <span class="badge badge-dark">WEDDING</span>
                }
              </div>
              @if (selectedColor) {
                <div class="qv-color-pill">
                  <span class="dot" [style.background]="selectedHex()"></span>
                  {{ selectedColor }}
                </div>
              }
            </div>

            <div class="qv-body">
              <span class="section-eyebrow" style="margin-bottom: 0.3rem;">
                {{ p.category?.name }} · {{ p.fabric }}
              </span>
              <h2 class="serif-heading qv-title">{{ p.name }}</h2>

              <div class="qv-price-row">
                @if (p.salePrice && p.salePrice < p.price) {
                  <span class="qv-price">{{ p.salePrice | number }} EGP</span>
                  <span class="qv-old">{{ p.price | number }} EGP</span>
                } @else {
                  <span class="qv-price">{{ p.price | number }} EGP</span>
                }
              </div>

              <p class="qv-desc">{{ p.description }}</p>

              <!-- Interactive Color Swatches -->
              @if (p.colorVariants && p.colorVariants.length > 0) {
                <div class="qv-group">
                  <label class="form-label">Color: <strong>{{ selectedColor }}</strong></label>
                  <div class="qv-chips">
                    @for (v of p.colorVariants; track v.name) {
                      <button
                        type="button"
                        class="qv-color-btn"
                        [class.active]="selectedColor === v.name"
                        (click)="selectVariant(v)"
                      >
                        <span class="swatch-c" [style.background]="v.hex"></span>
                        <span>{{ v.name }}</span>
                      </button>
                    }
                  </div>
                </div>
              }

              <div class="qv-group">
                <label class="form-label">Size / Fit</label>
                <div class="qv-chips">
                  @for (sz of p.sizes; track sz) {
                    <button
                      type="button"
                      class="qv-chip"
                      [class.active]="selectedSize === sz"
                      (click)="selectedSize = sz"
                    >
                      {{ sz }}
                    </button>
                  }
                </div>
              </div>

              <div class="qv-actions">
                <button class="btn btn-primary" style="flex: 1;" (click)="add(p)">
                  <i class="fa-solid fa-bag-shopping"></i> Add to Bag
                </button>
                <button
                  class="btn btn-ghost"
                  [class.saved-heart]="wishlist.isSaved(p.id)"
                  (click)="wishlist.toggle(p)"
                  title="Save to Wishlist"
                >
                  <i [class]="wishlist.isSaved(p.id) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
                </button>
              </div>

              <a
                [routerLink]="['/product', p.slug]"
                [queryParams]="{ color: selectedColor }"
                class="qv-full-link"
                (click)="qv.close()"
              >
                View full tailoring details &amp; size chart <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .qv-backdrop {
      position: fixed;
      inset: 0;
      z-index: 980;
      background: rgba(16, 14, 12, 0.72);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
    }
    .qv-dialog {
      position: relative;
      width: 100%;
      max-width: 880px;
      max-height: 90vh;
      overflow-y: auto;
      background: #fff;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      animation: modalPop 0.3s var(--ease-luxury);
    }
    .qv-close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      z-index: 5;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle);
      background: rgba(255, 255, 255, 0.92);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }
    .qv-close:hover {
      background: var(--brand-charcoal);
      color: #fff;
    }
    .qv-grid {
      display: grid;
      grid-template-columns: 0.95fr 1.05fr;
    }
    .qv-media {
      position: relative;
      background: var(--surface-alt);
      min-height: 380px;
    }
    .qv-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.22s ease;
    }
    .qv-media img.swapping {
      opacity: 0.45;
    }
    .qv-tags {
      position: absolute;
      top: 1rem;
      left: 1rem;
      display: flex;
      gap: 0.4rem;
    }
    .qv-color-pill {
      position: absolute;
      bottom: 1rem;
      left: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      background: rgba(22, 20, 18, 0.85);
      backdrop-filter: blur(6px);
      color: #fff;
      padding: 0.36rem 0.78rem;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 500;
    }
    .qv-color-pill .dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.5);
    }
    .qv-body {
      padding: 2rem;
      display: flex;
      flex-direction: column;
    }
    .qv-title {
      font-size: 2rem;
      line-height: 1.15;
    }
    .qv-price-row {
      display: flex;
      align-items: baseline;
      gap: 0.65rem;
      margin: 0.65rem 0 1rem;
    }
    .qv-price {
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--brand-gold);
    }
    .qv-old {
      font-size: 0.95rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }
    .qv-desc {
      font-size: 0.88rem;
      color: var(--text-muted);
      font-weight: 300;
      margin-bottom: 1.25rem;
    }
    .qv-group {
      margin-bottom: 1rem;
    }
    .qv-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-top: 0.35rem;
    }
    .qv-color-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.38rem 0.8rem;
      border-radius: 999px;
      border: 1.5px solid var(--border-subtle);
      background: #fff;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .qv-color-btn.active {
      border-color: var(--brand-gold);
      background: var(--brand-cream-soft);
      font-weight: 600;
    }
    .swatch-c {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.2);
    }
    .qv-chip {
      padding: 0.4rem 0.85rem;
      border-radius: 7px;
      border: 1px solid var(--border-subtle);
      background: #fff;
      font-size: 0.82rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .qv-chip.active {
      background: var(--brand-charcoal);
      color: #fff;
      border-color: var(--brand-charcoal);
    }
    .qv-actions {
      display: flex;
      gap: 0.6rem;
      margin-top: 0.75rem;
    }
    .saved-heart {
      color: #d92d20 !important;
      border-color: #fda29b !important;
      background: #fef3f2 !important;
    }
    .qv-full-link {
      margin-top: 1.15rem;
      font-size: 0.84rem;
      color: var(--brand-gold);
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    @media (max-width: 720px) {
      .qv-grid {
        grid-template-columns: 1fr;
      }
      .qv-media {
        max-height: 320px;
      }
    }
  `,
})
export class QuickViewModalComponent {
  qv = inject(QuickViewService);
  cart = inject(CartService);
  wishlist = inject(WishlistService);
  router = inject(Router);

  selectedSize = 'L';
  selectedColor = '';
  selectedImageUrl = signal('');
  selectedHex = signal('#826300');
  swapping = signal(false);

  constructor() {
    effect(() => {
      const p = this.qv.product();
      if (p) {
        this.selectedSize = p.sizes?.[0] || 'L';
        const firstVariant = p.colorVariants?.[0];
        this.selectedColor = firstVariant?.name || p.colors?.[0] || 'Default';
        this.selectedImageUrl.set(firstVariant?.imageUrl || p.imageUrl);
        this.selectedHex.set(firstVariant?.hex || '#826300');
      }
    });
  }

  selectVariant(v: ProductColorVariant) {
    if (this.selectedColor === v.name) return;
    this.swapping.set(true);
    this.selectedColor = v.name;
    this.selectedImageUrl.set(v.imageUrl);
    this.selectedHex.set(v.hex);
    setTimeout(() => this.swapping.set(false), 180);
  }

  discountPct(p: Product): number {
    if (!p.salePrice || p.salePrice >= p.price) return 0;
    return Math.round(((p.price - p.salePrice) / p.price) * 100);
  }

  add(p: Product) {
    this.cart.addToCart(
      p,
      1,
      this.selectedSize,
      this.selectedColor,
      undefined,
      this.selectedImageUrl(),
    );
    this.qv.close();
  }
}
