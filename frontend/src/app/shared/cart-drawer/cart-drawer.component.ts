import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (cart.isOpen()) {
      <div class="drawer-backdrop" (click)="cart.closeDrawer()">
        <aside class="drawer-panel" (click)="$event.stopPropagation()">
          <div class="drawer-header">
            <div>
              <h3 class="serif-heading" style="font-size: 1.75rem;">Your Tailoring Bag</h3>
              <span style="font-size: 0.8rem; color: var(--text-muted);">
                {{ cart.itemCount() }} item(s) curated
              </span>
            </div>
            <button class="close-btn" (click)="cart.closeDrawer()" aria-label="Close bag">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          @if (cart.items().length > 0) {
            <div class="vip-progress-box">
              <div class="vip-label">
                @if (remainingForVip() === 0) {
                  <span>
                    <i class="fa-solid fa-sparkles" style="color: var(--brand-gold);"></i>
                    Unlocked <strong>VIP Garment Bag &amp; Express Delivery!</strong>
                  </span>
                } @else {
                  <span>
                    Add <strong>{{ remainingForVip() | number }} EGP</strong> more for complimentary VIP Garment Bag
                  </span>
                }
              </div>
              <div class="vip-track">
                <div class="vip-fill" [style.width.%]="vipPercent()"></div>
              </div>
            </div>
          }

          <div class="drawer-body">
            @if (cart.items().length === 0) {
              <div class="empty-bag">
                <div class="empty-circle">
                  <i class="fa-solid fa-bag-shopping empty-ico"></i>
                </div>
                <h4 class="serif-heading" style="font-size: 1.6rem; color: var(--brand-charcoal);">
                  Your Bag Is Empty
                </h4>
                <p>Explore our Savile-inspired suits, wedding tuxedos, and modern menswear.</p>
                <button class="btn btn-primary btn-sm" (click)="browseShop()">
                  Explore Collection <i class="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            } @else {
              @for (item of cart.items(); track $index) {
                <div class="bag-item">
                  <img [src]="item.selectedImageUrl || item.product.imageUrl" [alt]="item.product.name" />
                  <div class="bag-info">
                    <div class="bag-title">{{ item.product.name }}</div>
                    <div class="bag-meta">
                      Size: <strong>{{ item.selectedSize }}</strong> · {{ item.selectedColor }}
                    </div>
                    @if (item.customNotes) {
                      <div class="bag-note">Note: {{ item.customNotes }}</div>
                    }
                    <div class="bag-price-row">
                      <div class="qty-box">
                        <button (click)="cart.updateQuantity($index, -1)">−</button>
                        <span>{{ item.quantity }}</span>
                        <button (click)="cart.updateQuantity($index, 1)">+</button>
                      </div>
                      <span class="bag-price">
                        {{ (item.product.salePrice ?? item.product.price) * item.quantity | number }} EGP
                      </span>
                    </div>
                  </div>
                  <button class="remove-btn" (click)="cart.removeItem($index)" title="Remove">
                    <i class="fa-regular fa-trash-can"></i>
                  </button>
                </div>
              }
            }
          </div>

          @if (cart.items().length > 0) {
            <div class="drawer-footer">
              <button type="button" class="promo-hint" (click)="copyPromo()">
                <span><i class="fa-solid fa-tag"></i> Code <strong>MEGA10</strong> for 10% OFF</span>
                <span class="copy-tag">Tap to copy</span>
              </button>
              <div class="subtotal-row">
                <span>Estimated Subtotal</span>
                <strong>{{ cart.subtotal() | number }} EGP</strong>
              </div>
              <button class="btn btn-primary btn-lg" style="width: 100%;" (click)="goToCheckout()">
                Proceed to Checkout <i class="fa-solid fa-arrow-right"></i>
              </button>
            </div>
          }
        </aside>
      </div>
    }
  `,
  styles: `
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(16, 14, 12, 0.62);
      backdrop-filter: blur(4px);
      z-index: 960;
      display: flex;
      justify-content: flex-end;
    }
    .drawer-panel {
      width: 100%;
      max-width: 440px;
      height: 100%;
      background: #fff;
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-lg);
      animation: slideInRight 0.32s var(--ease-luxury);
    }
    .drawer-header {
      padding: 1.35rem 1.5rem;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--brand-cream-soft);
    }
    .close-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle);
      background: #fff;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .close-btn:hover {
      background: var(--brand-charcoal);
      color: #fff;
    }
    .vip-progress-box {
      padding: 0.85rem 1.5rem;
      background: #fffdf9;
      border-bottom: 1px solid var(--border-subtle);
    }
    .vip-label {
      font-size: 0.78rem;
      color: var(--text-main);
      margin-bottom: 0.45rem;
    }
    .vip-track {
      height: 6px;
      border-radius: 999px;
      background: var(--border-subtle);
      overflow: hidden;
    }
    .vip-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--brand-gold), #d9af3b);
      border-radius: 999px;
      transition: width 0.4s var(--ease-luxury);
    }
    .drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 1.25rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .empty-bag {
      margin: auto;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-muted);
      max-width: 280px;
    }
    .empty-circle {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: var(--brand-cream);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .empty-ico {
      font-size: 1.8rem;
      color: var(--brand-gold);
    }
    .bag-item {
      display: flex;
      gap: 0.9rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-subtle);
      align-items: flex-start;
    }
    .bag-item img {
      width: 74px;
      height: 92px;
      object-fit: cover;
      border-radius: 10px;
    }
    .bag-info {
      flex: 1;
    }
    .bag-title {
      font-weight: 600;
      font-size: 0.93rem;
    }
    .bag-meta {
      font-size: 0.77rem;
      color: var(--text-muted);
      margin-top: 2px;
    }
    .bag-note {
      font-size: 0.74rem;
      color: var(--brand-gold-dark);
      margin-top: 2px;
    }
    .bag-price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.65rem;
    }
    .qty-box {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border-subtle);
      border-radius: 7px;
      overflow: hidden;
    }
    .qty-box button {
      width: 28px;
      height: 28px;
      border: none;
      background: var(--surface-alt);
      cursor: pointer;
      font-weight: 600;
    }
    .qty-box span {
      padding: 0 0.65rem;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .bag-price {
      font-weight: 700;
      color: var(--brand-gold);
      font-size: 0.92rem;
    }
    .remove-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      padding: 4px;
    }
    .remove-btn:hover {
      color: var(--danger);
    }
    .drawer-footer {
      padding: 1.25rem 1.5rem;
      border-top: 1px solid var(--border-subtle);
      background: var(--brand-cream-soft);
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .promo-hint {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.78rem;
      color: var(--brand-gold-dark);
      background: var(--brand-cream);
      padding: 0.55rem 0.8rem;
      border-radius: 8px;
      border: 1px dashed rgba(130, 99, 0, 0.35);
      cursor: pointer;
    }
    .copy-tag {
      font-size: 0.7rem;
      font-weight: 600;
      text-decoration: underline;
    }
    .subtotal-row {
      display: flex;
      justify-content: space-between;
      font-size: 1.08rem;
    }
  `,
})
export class CartDrawerComponent {
  cart = inject(CartService);
  private router = inject(Router);
  private toast = inject(ToastService);

  private readonly vipThreshold = 2500;

  remainingForVip = computed(() =>
    Math.max(0, this.vipThreshold - this.cart.subtotal()),
  );

  vipPercent = computed(() =>
    Math.min(100, Math.round((this.cart.subtotal() / this.vipThreshold) * 100)),
  );

  copyPromo() {
    navigator.clipboard?.writeText('MEGA10');
    this.toast.show('Promo code MEGA10 copied! Apply it at checkout.', 'success');
  }

  browseShop() {
    this.cart.closeDrawer();
    this.router.navigate(['/shop']);
  }

  goToCheckout() {
    this.cart.closeDrawer();
    this.router.navigate(['/checkout']);
  }
}
