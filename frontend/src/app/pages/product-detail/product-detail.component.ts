import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product, ProductColorVariant } from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  template: `
    <div class="container detail-page">
      @if (loading()) {
        <div class="detail-grid">
          <div class="skeleton-box" style="height: 520px; border-radius: 22px;"></div>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="skeleton-box" style="height: 20px; width: 35%;"></div>
            <div class="skeleton-box" style="height: 44px; width: 75%;"></div>
            <div class="skeleton-box" style="height: 28px; width: 30%;"></div>
            <div class="skeleton-box" style="height: 90px; width: 100%;"></div>
            <div class="skeleton-box" style="height: 52px; width: 100%;"></div>
          </div>
        </div>
      } @else {
        @if (product(); as p) {
          <nav class="breadcrumb" data-aos="fade-down">
            <a routerLink="/">Home</a> /
            <a routerLink="/shop">Shop</a> /
            <span>{{ p.name }}</span>
          </nav>

          <div class="detail-grid">
            <div class="media-column" data-aos="fade-right">
              <div class="detail-media">
                <img
                  [src]="activeImageUrl()"
                  [alt]="p.name + ' - ' + selectedColor"
                  [class.swapping]="swapping()"
                />
                <div class="media-badge">
                  <span class="badge-dot" [style.background]="activeHex()"></span>
                  {{ selectedColor }} · Ready to Tailor
                </div>
              </div>

              <!-- Color Variant Thumbnails -->
              @if (p.colorVariants && p.colorVariants.length > 1) {
                <div class="variant-thumbs">
                  @for (v of p.colorVariants; track v.name) {
                    <button
                      type="button"
                      class="v-thumb"
                      [class.active]="selectedColor === v.name"
                      (click)="selectVariant(v)"
                    >
                      <img [src]="v.imageUrl" [alt]="v.name" />
                      <span>{{ v.name }}</span>
                    </button>
                  }
                </div>
              }
            </div>

            <div class="detail-info" data-aos="fade-left">
              <div class="badges-row">
                <span class="badge badge-gold">{{ p.category?.name }}</span>
                <span class="badge badge-dark">{{ p.fabric }}</span>
                @if (p.isWedding) {
                  <span class="badge badge-success">Wedding Collection</span>
                }
              </div>

              <h1 class="detail-title">{{ p.name }}</h1>

              <div class="detail-price-box">
                @if (p.salePrice && p.salePrice < p.price) {
                  <span class="current-price">{{ p.salePrice | number }} EGP</span>
                  <span class="old-price">{{ p.price | number }} EGP</span>
                  <span class="badge badge-success">SAVE {{ p.price - p.salePrice | number }} EGP</span>
                } @else {
                  <span class="current-price">{{ p.price | number }} EGP</span>
                }
              </div>

              <p class="detail-desc">{{ p.description }}</p>

              <!-- Interactive Color Swatches -->
              @if (p.colorVariants && p.colorVariants.length > 0) {
                <div class="selector-block">
                  <label class="form-label">
                    Color / Shade: <strong style="color: var(--brand-gold);">{{ selectedColor }}</strong>
                  </label>
                  <div class="color-pills-row">
                    @for (v of p.colorVariants; track v.name) {
                      <button
                        type="button"
                        class="color-pill-btn"
                        [class.selected]="selectedColor === v.name"
                        (click)="selectVariant(v)"
                      >
                        <span class="swatch-circle" [style.background]="v.hex"></span>
                        <span>{{ v.name }}</span>
                      </button>
                    }
                  </div>
                </div>
              } @else if (p.colors.length > 0) {
                <div class="selector-block">
                  <label class="form-label">Color / Shade</label>
                  <div class="chips-row">
                    @for (col of p.colors; track col) {
                      <button
                        type="button"
                        class="chip-btn"
                        [class.selected]="selectedColor === col"
                        (click)="selectedColor = col"
                      >
                        {{ col }}
                      </button>
                    }
                  </div>
                </div>
              }

              <!-- Size Selector -->
              <div class="selector-block">
                <div class="selector-head">
                  <label class="form-label">Select Size / Fit</label>
                  <div style="display: flex; gap: 1rem;">
                    <button type="button" class="measure-link-btn" (click)="sizeGuideOpen.set(true)">
                      <i class="fa-solid fa-ruler-horizontal"></i> Size Chart
                    </button>
                    <a routerLink="/profile" class="measure-link">
                      <i class="fa-solid fa-ruler-combined"></i> My Profile
                    </a>
                  </div>
                </div>
                <div class="chips-row">
                  @for (sz of p.sizes; track sz) {
                    <button
                      type="button"
                      class="chip-btn"
                      [class.selected]="selectedSize === sz"
                      (click)="selectedSize = sz"
                    >
                      {{ sz }}
                    </button>
                  }
                </div>
              </div>

              <!-- Optional Bespoke Note -->
              <div class="form-group" style="margin-top: 1rem;">
                <label class="form-label">Tailor Customization Note (Optional)</label>
                <input
                  type="text"
                  class="form-control"
                  placeholder="e.g. Monogram initials A.H, sleeve +1cm, double vent..."
                  [(ngModel)]="customNotes"
                />
              </div>

              <div class="purchase-row">
                <div class="qty-control">
                  <button type="button" (click)="qty = qty > 1 ? qty - 1 : 1">−</button>
                  <span>{{ qty }}</span>
                  <button type="button" (click)="qty = qty + 1">+</button>
                </div>
                <button type="button" class="btn btn-primary btn-lg" style="flex: 1;" (click)="addToBag(p)">
                  <i class="fa-solid fa-bag-shopping"></i> Add to Bag
                </button>
                <button type="button" class="btn btn-dark btn-lg" (click)="buyNow(p)">
                  Pay Now
                </button>
                <button
                  type="button"
                  class="btn btn-ghost btn-lg"
                  [class.liked-heart]="wishlist.isSaved(p.id)"
                  (click)="wishlist.toggle(p)"
                  title="Save to Wishlist"
                >
                  <i [class]="wishlist.isSaved(p.id) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
                </button>
              </div>

              <!-- Interactive Info Tabs -->
              <div class="info-tabs">
                <div class="info-tab-btns">
                  <button [class.active]="infoTab() === 'craft'" (click)="infoTab.set('craft')">Fabric &amp; Craft</button>
                  <button [class.active]="infoTab() === 'fit'" (click)="infoTab.set('fit')">Fit Guarantee</button>
                  <button [class.active]="infoTab() === 'delivery'" (click)="infoTab.set('delivery')">Delivery &amp; Care</button>
                </div>
                <div class="info-tab-body">
                  @if (infoTab() === 'craft') {
                    Tailored using genuine <strong>{{ p.fabric }}</strong> ({{ p.pattern || 'Signature' }} finish) in <strong>{{ selectedColor }}</strong> with breathable natural lining and hand-finished seams.
                  } @else if (infoTab() === 'fit') {
                    Every garment includes complimentary sleeve and hem tailoring. Choose <strong>Custom Fit</strong> to craft according to your saved 35-point profile.
                  } @else {
                    Complimentary express courier delivery inside Cairo &amp; Alexandria within 2–4 business days. Bespoke fittings take 7–10 days.
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Related Garments -->
          @if (relatedProducts().length > 0) {
            <section class="related-section">
              <div class="section-header" data-aos="fade-up" style="margin-bottom: 2rem;">
                <span class="section-eyebrow">COMPLETE THE WARDROBE</span>
                <h2 class="section-title">You May Also Like</h2>
              </div>
              <div class="related-grid">
                @for (rp of relatedProducts(); track rp.id; let idx = $index) {
                  <app-product-card [product]="rp" [aosDelay]="idx * 90" />
                }
              </div>
            </section>
          }
        }
      }
    </div>

    <!-- Size Chart Modal -->
    @if (sizeGuideOpen()) {
      <div class="sg-backdrop" (click)="sizeGuideOpen.set(false)">
        <div class="sg-modal" (click)="$event.stopPropagation()">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h3 class="serif-heading" style="font-size: 1.8rem;">TAILOR Size &amp; Measurement Guide</h3>
            <button class="btn btn-ghost btn-sm" (click)="sizeGuideOpen.set(false)">✕</button>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
            All values in centimeters (cm). For exact posture sculpting, select <strong>Custom Fit</strong> or book a Home Tailor Visit.
          </p>
          <table class="sg-table">
            <thead>
              <tr>
                <th>Size</th>
                <th>Chest (cm)</th>
                <th>Waist (cm)</th>
                <th>Shoulder (cm)</th>
                <th>Sleeve (cm)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>S</strong></td><td>92 – 96</td><td>78 – 82</td><td>44</td><td>62</td></tr>
              <tr><td><strong>M</strong></td><td>97 – 101</td><td>83 – 87</td><td>46</td><td>63.5</td></tr>
              <tr><td><strong>L</strong></td><td>102 – 107</td><td>88 – 93</td><td>47.5</td><td>65</td></tr>
              <tr><td><strong>XL</strong></td><td>108 – 114</td><td>94 – 100</td><td>49</td><td>66</td></tr>
              <tr><td><strong>XXL</strong></td><td>115 – 122</td><td>101 – 108</td><td>51</td><td>67.5</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
  styles: `
    .detail-page {
      padding-top: 2rem;
    }
    .breadcrumb {
      font-size: 0.84rem;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
      display: flex;
      gap: 0.5rem;
    }
    .breadcrumb a:hover {
      color: var(--brand-gold);
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 3rem;
      align-items: start;
    }
    .media-column {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .detail-media {
      position: relative;
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border-subtle);
      background: var(--surface-alt);
      box-shadow: var(--shadow-sm);
    }
    .detail-media img {
      width: 100%;
      max-height: 620px;
      object-fit: cover;
      transition: opacity 0.22s ease;
    }
    .detail-media img.swapping {
      opacity: 0.45;
    }
    .media-badge {
      position: absolute;
      bottom: 1rem;
      left: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(22, 20, 18, 0.88);
      backdrop-filter: blur(6px);
      color: #f6d58e;
      padding: 0.44rem 0.95rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 500;
    }
    .badge-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.65);
    }
    .variant-thumbs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.7rem;
    }
    .v-thumb {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem;
      border-radius: 12px;
      border: 2px solid var(--border-subtle);
      background: #fff;
      cursor: pointer;
      transition: all 0.22s ease;
    }
    .v-thumb:hover {
      border-color: rgba(130, 99, 0, 0.45);
      transform: translateY(-2px);
    }
    .v-thumb.active {
      border-color: var(--brand-gold);
      background: var(--brand-cream-soft);
      box-shadow: 0 4px 12px rgba(130, 99, 0, 0.16);
    }
    .v-thumb img {
      width: 100%;
      aspect-ratio: 4 / 5;
      object-fit: cover;
      border-radius: 8px;
    }
    .v-thumb span {
      font-size: 0.7rem;
      font-weight: 500;
      color: var(--text-main);
      text-align: center;
      line-height: 1.2;
    }
    .badges-row {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 0.75rem;
    }
    .detail-title {
      font-size: clamp(2.1rem, 3.6vw, 3rem);
      line-height: 1.12;
      margin-bottom: 0.75rem;
    }
    .detail-price-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-bottom: 1.25rem;
    }
    .current-price {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--brand-gold);
    }
    .old-price {
      font-size: 1.05rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }
    .detail-desc {
      color: var(--text-muted);
      font-weight: 300;
      margin-bottom: 1.5rem;
      line-height: 1.75;
    }
    .selector-block {
      margin-bottom: 1.35rem;
    }
    .color-pills-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
      margin-top: 0.45rem;
    }
    .color-pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.48rem 0.95rem;
      border-radius: 999px;
      border: 1.5px solid var(--border-subtle);
      background: #fff;
      font-size: 0.84rem;
      cursor: pointer;
      transition: all 0.22s ease;
    }
    .color-pill-btn:hover {
      border-color: var(--brand-gold);
    }
    .color-pill-btn.selected {
      border-color: var(--brand-gold);
      background: var(--brand-cream-soft);
      font-weight: 600;
      box-shadow: 0 0 0 3px rgba(130, 99, 0, 0.14);
    }
    .swatch-circle {
      width: 17px;
      height: 17px;
      border-radius: 50%;
      border: 1.5px solid rgba(0, 0, 0, 0.18);
      flex-shrink: 0;
    }
    .selector-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.45rem;
    }
    .measure-link,
    .measure-link-btn {
      font-size: 0.8rem;
      color: var(--brand-gold);
      font-weight: 500;
      background: none;
      border: none;
      cursor: pointer;
    }
    .chips-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .chip-btn {
      padding: 0.52rem 1.05rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
      background: #fff;
      font-size: 0.86rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .chip-btn.selected {
      background: var(--brand-charcoal);
      color: #fff;
      border-color: var(--brand-charcoal);
      box-shadow: 0 4px 12px rgba(22, 20, 18, 0.2);
    }
    .purchase-row {
      display: flex;
      gap: 0.65rem;
      margin-top: 1.5rem;
      flex-wrap: wrap;
    }
    .qty-control {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }
    .qty-control button {
      width: 40px;
      height: 48px;
      border: none;
      background: transparent;
      font-size: 1.1rem;
      cursor: pointer;
    }
    .qty-control span {
      padding: 0 0.85rem;
      font-weight: 600;
    }
    .liked-heart {
      color: #e11d48 !important;
      border-color: #fda4af !important;
      background: #fff1f2 !important;
    }
    .info-tabs {
      margin-top: 1.75rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
      background: var(--brand-cream-soft);
    }
    .info-tab-btns {
      display: flex;
      border-bottom: 1px solid var(--border-subtle);
      background: #fff;
    }
    .info-tab-btns button {
      flex: 1;
      padding: 0.72rem;
      border: none;
      background: transparent;
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--text-muted);
      cursor: pointer;
      border-bottom: 2px solid transparent;
    }
    .info-tab-btns button.active {
      color: var(--brand-gold);
      border-bottom-color: var(--brand-gold);
      font-weight: 600;
    }
    .info-tab-body {
      padding: 1.1rem 1.25rem;
      font-size: 0.86rem;
      color: var(--text-main);
      font-weight: 300;
    }
    .related-section {
      margin-top: 5rem;
      padding-top: 3rem;
      border-top: 1px solid var(--border-subtle);
    }
    .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1.4rem;
    }
    .sg-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(16, 14, 12, 0.72);
      backdrop-filter: blur(5px);
      z-index: 990;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .sg-modal {
      background: #fff;
      width: 100%;
      max-width: 600px;
      border-radius: var(--radius-lg);
      padding: 1.75rem;
      box-shadow: var(--shadow-lg);
      animation: modalPop 0.25s var(--ease-luxury);
    }
    .sg-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.86rem;
    }
    .sg-table th,
    .sg-table td {
      padding: 0.7rem;
      text-align: center;
      border-bottom: 1px solid var(--border-subtle);
    }
    .sg-table th {
      background: var(--brand-cream-soft);
      font-size: 0.76rem;
      text-transform: uppercase;
    }
    @media (max-width: 860px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private cart = inject(CartService);
  private aos = inject(AosService);
  wishlist = inject(WishlistService);

  product = signal<Product | null>(null);
  relatedProducts = signal<Product[]>([]);
  loading = signal(true);
  sizeGuideOpen = signal(false);
  infoTab = signal<'craft' | 'fit' | 'delivery'>('craft');

  selectedSize = 'L';
  selectedColor = '';
  activeImageUrl = signal('');
  activeHex = signal('#826300');
  swapping = signal(false);
  customNotes = '';
  qty = 1;

  ngOnInit() {
    this.route.params.subscribe((params) => {
      const slug = params['slug'];
      const preferredColor = this.route.snapshot.queryParams['color'];
      this.loading.set(true);
      this.api.getProduct(slug).subscribe({
        next: (p) => {
          this.product.set(p);
          this.selectedSize = p.sizes?.[0] || 'L';

          const variants = p.colorVariants ?? [];
          const matched = preferredColor
            ? variants.find(
                (v) => v.name.toLowerCase() === preferredColor.toLowerCase(),
              )
            : null;
          const initial = matched || variants[0];

          this.selectedColor = initial?.name || p.colors?.[0] || 'Default';
          this.activeImageUrl.set(initial?.imageUrl || p.imageUrl);
          this.activeHex.set(initial?.hex || '#826300');

          this.loading.set(false);
          this.loadRelated(p);
          this.aos.refresh();
        },
        error: () => {
          this.loading.set(false);
          this.router.navigate(['/shop']);
        },
      });
    });
  }

  selectVariant(v: ProductColorVariant) {
    if (this.selectedColor === v.name) return;
    this.swapping.set(true);
    this.selectedColor = v.name;
    this.activeImageUrl.set(v.imageUrl);
    this.activeHex.set(v.hex);
    setTimeout(() => this.swapping.set(false), 180);
  }

  private loadRelated(current: Product) {
    this.api.getProducts({}).subscribe((all) => {
      const filtered = all
        .filter((item) => item.id !== current.id)
        .sort((a, b) =>
          a.categoryId === current.categoryId
            ? -1
            : b.categoryId === current.categoryId
              ? 1
              : 0,
        )
        .slice(0, 4);
      this.relatedProducts.set(filtered);
      this.aos.refresh();
    });
  }

  addToBag(p: Product) {
    this.cart.addToCart(
      p,
      this.qty,
      this.selectedSize,
      this.selectedColor,
      this.customNotes || undefined,
      this.activeImageUrl(),
    );
  }

  buyNow(p: Product) {
    this.cart.addToCart(
      p,
      this.qty,
      this.selectedSize,
      this.selectedColor,
      this.customNotes || undefined,
      this.activeImageUrl(),
    );
    this.cart.closeDrawer();
    this.router.navigate(['/checkout']);
  }
}
