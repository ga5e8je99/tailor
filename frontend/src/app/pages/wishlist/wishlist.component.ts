import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <section class="wishlist-hero">
      <div class="container" data-aos="fade-up">
        <span class="section-eyebrow" style="color: #f6d58e;">
          <i class="fa-solid fa-heart"></i> PERSONAL CURATION
        </span>
        <h1 class="section-title" style="color: #fff;">My Saved Wishlist</h1>
        <p class="hero-sub">
          Your handpicked garments saved for upcoming occasions, fittings, and seasonal wardrobe refreshes.
        </p>
      </div>
    </section>

    <div class="container wishlist-body">
      @if (loading()) {
        <div class="wishlist-grid">
          @for (sk of [1, 2, 3, 4]; track sk) {
            <div class="skeleton-card">
              <div class="skeleton-box skeleton-card-img"></div>
              <div class="skeleton-card-lines">
                <div class="skeleton-box" style="height: 12px; width: 45%;"></div>
                <div class="skeleton-box" style="height: 18px; width: 80%;"></div>
                <div class="skeleton-box" style="height: 16px; width: 35%;"></div>
              </div>
            </div>
          }
        </div>
      } @else if (savedProducts().length === 0) {
        <div class="empty-wishlist" data-aos="zoom-in">
          <div class="empty-heart-ring">
            <i class="fa-regular fa-heart"></i>
          </div>
          <h2 class="serif-heading" style="font-size: 2.1rem;">Your Wishlist Is Empty</h2>
          <p style="color: var(--text-muted); max-width: 460px; font-weight: 300;">
            Tap the heart icon on any suit, tuxedo, or overshirt to save it here for quick access later.
          </p>
          <div class="empty-actions">
            <a routerLink="/shop" class="btn btn-primary btn-lg">
              Explore Shop <i class="fa-solid fa-arrow-right"></i>
            </a>
            <a routerLink="/weddings" class="btn btn-outline btn-lg">
              Wedding Collection
            </a>
          </div>
        </div>
      } @else {
        <div class="wishlist-toolbar" data-aos="fade-down">
          <span class="saved-count">
            <strong>{{ savedProducts().length }}</strong> saved garment(s) in your wardrobe
          </span>
          <div class="toolbar-btns">
            <button type="button" class="btn btn-primary btn-sm" (click)="addAllToBag()">
              <i class="fa-solid fa-bag-shopping"></i> Add All to Bag
            </button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="wishlist.clear()">
              <i class="fa-regular fa-trash-can"></i> Clear All
            </button>
          </div>
        </div>

        <div class="wishlist-grid">
          @for (prod of savedProducts(); track prod.id; let idx = $index) {
            <app-product-card [product]="prod" [aosDelay]="(idx % 4) * 70" />
          }
        </div>
      }
    </div>
  `,
  styles: `
    .wishlist-hero {
      background: linear-gradient(rgba(20, 18, 16, 0.78), rgba(20, 18, 16, 0.84)),
        url('/images/banner-made-to-order.jpg') center/cover no-repeat;
      padding: 4rem 1rem;
      text-align: center;
    }
    .hero-sub {
      color: rgba(255, 255, 255, 0.82);
      max-width: 560px;
      margin: 0.65rem auto 0;
      font-weight: 300;
    }
    .wishlist-body {
      padding-top: 2.75rem;
    }
    .wishlist-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      padding-bottom: 1rem;
      margin-bottom: 1.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .saved-count {
      font-size: 0.94rem;
      color: var(--text-muted);
    }
    .toolbar-btns {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .wishlist-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 1.5rem;
    }
    .empty-wishlist {
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 4.5rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
      max-width: 720px;
      margin: 1rem auto;
    }
    .empty-heart-ring {
      width: 78px;
      height: 78px;
      border-radius: 50%;
      background: #fff;
      border: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      color: #e11d48;
      box-shadow: var(--shadow-sm);
      margin-bottom: 0.25rem;
    }
    .empty-actions {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 0.75rem;
    }
  `,
})
export class WishlistComponent implements OnInit {
  private api = inject(ApiService);
  private cart = inject(CartService);
  private aos = inject(AosService);
  private toast = inject(ToastService);
  wishlist = inject(WishlistService);

  private allProducts = signal<Product[]>([]);
  loading = signal(true);

  savedProducts = computed(() => {
    const savedIds = this.wishlist.ids();
    return this.allProducts().filter((p) => savedIds.includes(p.id));
  });

  ngOnInit() {
    this.api.getProducts({}).subscribe({
      next: (items) => {
        this.allProducts.set(items);
        this.loading.set(false);
        this.aos.refresh();
      },
      error: () => this.loading.set(false),
    });
  }

  addAllToBag() {
    const items = this.savedProducts();
    items.forEach((p) => this.cart.addToCart(p, 1));
    this.toast.show(`Added ${items.length} saved garment(s) to your bag!`);
  }
}
