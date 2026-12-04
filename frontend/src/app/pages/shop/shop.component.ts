import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Category, Product } from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    <section class="catalog-hero" [class.wedding-hero]="weddingMode()">
      <div class="container" data-aos="fade-up">
        <span class="section-eyebrow" style="color: #f6d58e;">
          {{ weddingMode() ? 'CEREMONIAL & BLACK TIE' : 'READY-TO-WEAR & BESPOKE' }}
        </span>
        <h1 class="section-title" style="color: #fff;">
          {{ weddingMode() ? 'Weddings & Formal Attire' : 'The TAILOR Collection' }}
        </h1>
        <p style="color: rgba(255,255,255,0.82); max-width: 600px; margin: 0.65rem auto 0; font-weight: 300;">
          {{
            weddingMode()
              ? 'Distinguished three-piece groom suits, peak-lapel tuxedos, and Egyptian cotton ceremonial shirts.'
              : 'Refine by garment category, Italian & Egyptian fabrics, or keyword search.'
          }}
        </p>
      </div>
    </section>

    <div class="container catalog-layout">
      <!-- Mobile Filter Toggle -->
      <div class="mobile-filter-bar">
        <button class="btn btn-ghost btn-sm" (click)="mobileFilterOpen.set(!mobileFilterOpen())">
          <i class="fa-solid fa-sliders"></i>
          {{ mobileFilterOpen() ? 'Hide Filters' : 'Show Filters' }}
          @if (activeFilterCount() > 0) {
            <span class="badge badge-gold">{{ activeFilterCount() }}</span>
          }
        </button>
        <span class="results-count">{{ products().length }} garments</span>
      </div>

      <!-- Sidebar Filters -->
      <aside class="filters-panel" [class.mobile-show]="mobileFilterOpen()" data-aos="fade-right">
        <div class="filter-head">
          <strong><i class="fa-solid fa-sliders"></i> Refine Selection</strong>
          @if (hasActiveFilters()) {
            <button class="clear-link" (click)="resetFilters()">Reset all</button>
          }
        </div>

        <div class="filter-section">
          <label class="filter-title">Search Keyword</label>
          <input
            type="text"
            class="form-control"
            placeholder="Suit, shirt, linen..."
            [(ngModel)]="searchTerm"
            (input)="loadProducts()"
          />
        </div>

        <div class="filter-section">
          <div class="filter-title">Categories</div>
          <div class="check-list">
            @for (cat of categories(); track cat.id) {
              <label class="check-item">
                <input
                  type="checkbox"
                  [checked]="selectedCategories().includes(cat.slug)"
                  (change)="toggleCategory(cat.slug)"
                />
                <span>{{ cat.name }}</span>
              </label>
            }
          </div>
        </div>

        <div class="filter-section">
          <div class="filter-title">Cloth &amp; Fabric</div>
          <div class="check-list">
            @for (fab of availableFabrics; track fab) {
              <label class="check-item">
                <input
                  type="checkbox"
                  [checked]="selectedFabrics().includes(fab)"
                  (change)="toggleFabric(fab)"
                />
                <span>{{ fab }}</span>
              </label>
            }
          </div>
        </div>
      </aside>

      <!-- Main Grid -->
      <main class="catalog-main">
        <div class="toolbar">
          <span class="results-count">Showing <strong>{{ products().length }}</strong> tailored garment(s)</span>
          <div class="sort-wrap">
            <label for="sortSel">Sort:</label>
            <select id="sortSel" class="form-control sort-select" [(ngModel)]="sortBy" (change)="loadProducts()">
              <option value="">Featured / Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        <!-- Active Filter Chips -->
        @if (hasActiveFilters()) {
          <div class="active-chips">
            @for (slug of selectedCategories(); track slug) {
              <button class="active-chip" (click)="toggleCategory(slug)">
                Category: {{ categoryName(slug) }} <i class="fa-solid fa-xmark"></i>
              </button>
            }
            @for (fab of selectedFabrics(); track fab) {
              <button class="active-chip" (click)="toggleFabric(fab)">
                Cloth: {{ fab }} <i class="fa-solid fa-xmark"></i>
              </button>
            }
          </div>
        }

        @if (loading()) {
          <div class="products-grid">
            @for (sk of [1, 2, 3, 4, 5, 6]; track sk) {
              <div class="skeleton-card">
                <div class="skeleton-box skeleton-card-img"></div>
                <div class="skeleton-card-lines">
                  <div class="skeleton-box" style="height: 12px; width: 45%;"></div>
                  <div class="skeleton-box" style="height: 18px; width: 85%;"></div>
                  <div class="skeleton-box" style="height: 16px; width: 40%;"></div>
                </div>
              </div>
            }
          </div>
        } @else if (products().length === 0) {
          <div class="empty-state" data-aos="fade-up">
            <i class="fa-solid fa-shirt" style="font-size: 2.2rem; color: var(--brand-gold);"></i>
            <h3 class="serif-heading" style="font-size: 1.7rem;">No Matching Garments</h3>
            <p style="color: var(--text-muted); font-size: 0.9rem;">Try adjusting or clearing your active category or cloth filters.</p>
            <button class="btn btn-outline btn-sm" (click)="resetFilters()">Reset All Filters</button>
          </div>
        } @else {
          <div class="products-grid">
            @for (p of products(); track p.id; let idx = $index) {
              <app-product-card [product]="p" [aosDelay]="(idx % 4) * 70" />
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: `
    .catalog-hero {
      background: linear-gradient(rgba(20, 18, 16, 0.78), rgba(20, 18, 16, 0.82)),
        url('/images/banner-made-to-order.jpg') center/cover no-repeat;
      padding: 4.25rem 1rem;
      text-align: center;
    }
    .catalog-hero.wedding-hero {
      background: linear-gradient(rgba(20, 18, 16, 0.74), rgba(20, 18, 16, 0.8)),
        url('/images/bg-services.jpg') center/cover no-repeat;
    }
    .catalog-layout {
      display: grid;
      grid-template-columns: 275px 1fr;
      gap: 2.25rem;
      padding-top: 2.5rem;
    }
    .mobile-filter-bar {
      display: none;
    }
    .filters-panel {
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.45rem;
      height: fit-content;
      position: sticky;
      top: 90px;
    }
    .filter-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1.1rem;
    }
    .clear-link {
      background: none;
      border: none;
      color: var(--brand-gold);
      font-size: 0.8rem;
      cursor: pointer;
      text-decoration: underline;
    }
    .filter-section {
      margin-bottom: 1.35rem;
    }
    .filter-title {
      display: block;
      font-size: 0.77rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.65rem;
      color: var(--brand-charcoal);
    }
    .check-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .check-item {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      font-size: 0.87rem;
      cursor: pointer;
      color: var(--text-main);
    }
    .check-item input {
      accent-color: var(--brand-gold);
      width: 16px;
      height: 16px;
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .results-count {
      font-size: 0.9rem;
      color: var(--text-muted);
    }
    .sort-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
    }
    .sort-select {
      width: auto;
      padding: 0.48rem 0.85rem;
    }
    .active-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }
    .active-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.34rem 0.8rem;
      border-radius: 999px;
      background: var(--brand-cream);
      border: 1px solid rgba(130, 99, 0, 0.25);
      color: var(--brand-gold-dark);
      font-size: 0.78rem;
      font-weight: 500;
      cursor: pointer;
    }
    .active-chip:hover {
      background: var(--brand-gold);
      color: #fff;
    }
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1.4rem;
    }
    .empty-state {
      text-align: center;
      padding: 4rem 1.25rem;
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }
    @media (max-width: 920px) {
      .catalog-layout {
        grid-template-columns: 1fr;
        gap: 1.25rem;
      }
      .mobile-filter-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .filters-panel {
        position: static;
        display: none;
      }
      .filters-panel.mobile-show {
        display: block;
        animation: fadeIn 0.25s ease;
      }
    }
  `,
})
export class ShopComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private aos = inject(AosService);

  weddingMode = signal(false);
  mobileFilterOpen = signal(false);
  categories = signal<Category[]>([]);
  products = signal<Product[]>([]);
  loading = signal(true);

  selectedCategories = signal<string[]>([]);
  selectedFabrics = signal<string[]>([]);
  searchTerm = '';
  sortBy = '';

  availableFabrics = ['Wool', 'Cotton', 'Linen', 'Oxford', 'Weave', 'Knitted'];

  activeFilterCount = computed(
    () =>
      this.selectedCategories().length + this.selectedFabrics().length,
  );

  ngOnInit() {
    this.weddingMode.set(!!this.route.snapshot.data['weddingOnly']);
    this.api.getCategories().subscribe((cats) => this.categories.set(cats));

    this.route.queryParams.subscribe((params) => {
      if (params['category']) {
        this.selectedCategories.set([params['category']]);
      }
      this.loadProducts();
    });
  }

  categoryName(slug: string): string {
    return this.categories().find((c) => c.slug === slug)?.name || slug;
  }

  loadProducts() {
    this.loading.set(true);
    this.api
      .getProducts({
        search: this.searchTerm,
        categories: this.selectedCategories(),
        fabrics: this.selectedFabrics(),
        wedding: this.weddingMode() ? true : undefined,
        sort: this.sortBy,
      })
      .subscribe({
        next: (items) => {
          this.products.set(items);
          this.loading.set(false);
          this.aos.refresh();
        },
        error: () => this.loading.set(false),
      });
  }

  toggleCategory(slug: string) {
    this.selectedCategories.update((list) =>
      list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug],
    );
    this.loadProducts();
  }

  toggleFabric(fab: string) {
    this.selectedFabrics.update((list) =>
      list.includes(fab) ? list.filter((f) => f !== fab) : [...list, fab],
    );
    this.loadProducts();
  }

  hasActiveFilters() {
    return (
      this.selectedCategories().length > 0 ||
      this.selectedFabrics().length > 0 ||
      this.searchTerm.trim().length > 0
    );
  }

  resetFilters() {
    this.selectedCategories.set([]);
    this.selectedFabrics.set([]);
    this.searchTerm = '';
    this.sortBy = '';
    this.loadProducts();
  }
}
