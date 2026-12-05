import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Product } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="nav-fixed-shell">
      <div class="promo-bar" [class.hidden-promo]="isScrolled()">
        <div class="container promo-inner">
          <span class="promo-tag">MEGA SALE</span>
          <span>
            Complimentary alterations &amp; <strong>10% OFF</strong> with code <code>MEGA10</code>
          </span>
        </div>
      </div>

      <header class="site-header" [class.scrolled]="isScrolled()">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <img src="/images/logo.ico" alt="TAILOR" class="brand-logo" />
          <div class="brand-stack">
            <span class="brand-name">TAILOR</span>
            <span class="brand-sub">BESPOKE ATELIER</span>
          </div>
        </a>

        <nav class="nav-links" [class.open]="mobileOpen()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMobile()">HOME</a>
          <a routerLink="/shop" routerLinkActive="active" (click)="closeMobile()">SHOP</a>
          <a routerLink="/weddings" routerLinkActive="active" (click)="closeMobile()">WEDDINGS</a>
          <a routerLink="/services" routerLinkActive="active" (click)="closeMobile()">SERVICES</a>
          <a routerLink="/contact" routerLinkActive="active" (click)="closeMobile()">CONTACT</a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" routerLinkActive="active" class="admin-pill" (click)="closeMobile()">
              <i class="fa-solid fa-crown"></i> ADMIN
            </a>
          }
        </nav>

        <div class="nav-actions">
          <button class="search-trigger" title="Search catalog (Ctrl+K)" (click)="openSearch()">
            <i class="fa-solid fa-magnifying-glass"></i>
            <span class="search-hint">Search...</span>
            <kbd>⌘K</kbd>
          </button>

          <a routerLink="/wishlist" routerLinkActive="active-heart" class="icon-btn" title="Saved Wishlist" [class.has-saved]="wishlist.count() > 0">
            <i [class]="wishlist.count() > 0 ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
            @if (wishlist.count() > 0) {
              <span class="cart-badge heart-badge">{{ wishlist.count() }}</span>
            }
          </a>

          @if (auth.isLoggedIn()) {
            <a routerLink="/profile" class="user-chip" title="My Account">
              <i class="fa-regular fa-user"></i>
              <span class="user-name">{{ auth.user()?.firstName }}</span>
            </a>
          } @else {
            <a routerLink="/login" class="icon-btn" title="Sign in / Register">
              <i class="fa-regular fa-user"></i>
            </a>
          }

          <button class="icon-btn cart-btn" title="Shopping Bag" (click)="cart.openDrawer()">
            <i class="fa-solid fa-bag-shopping"></i>
            @if (cart.itemCount() > 0) {
              <span class="cart-badge">{{ cart.itemCount() }}</span>
            }
          </button>

          <button class="icon-btn burger-btn" (click)="toggleMobile()" aria-label="Menu">
            <i class="fa-solid" [class.fa-bars]="!mobileOpen()" [class.fa-xmark]="mobileOpen()"></i>
          </button>
        </div>
      </div>
    </header>
    </div>
    <div class="nav-spacer" aria-hidden="true"></div>

    @if (searchOpen()) {
      <div class="search-backdrop" (click)="closeSearch()">
        <div class="search-modal" (click)="$event.stopPropagation()">
          <div class="search-header">
            <div>
              <h3 class="serif-heading" style="font-size: 1.85rem;">Search TAILOR Collection</h3>
              <p style="font-size: 0.84rem; color: var(--text-muted);">
                Suits, tuxedos, overshirts, hoodies &amp; fine Italian/Egyptian cloths
              </p>
            </div>
            <button class="icon-btn" (click)="closeSearch()">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div class="search-input-wrap">
            <i class="fa-solid fa-magnifying-glass search-ico"></i>
            <input
              type="text"
              class="form-control search-field"
              placeholder="Search e.g. Tuxedo, Wool Suit, Linen, Hoodie..."
              [(ngModel)]="searchQuery"
              (input)="onSearchInput()"
              autofocus
            />
          </div>

          <div class="trending-row">
            <span class="trending-lbl">Trending:</span>
            @for (tag of trendingTerms; track tag) {
              <button type="button" class="trend-chip" (click)="pickTrending(tag)">{{ tag }}</button>
            }
          </div>

          <div class="search-results">
            @if (searchResults().length === 0) {
              <p class="empty-search">No matching garments found. Try another keyword.</p>
            } @else {
              @for (item of searchResults(); track item.id) {
                <div class="search-item" (click)="goToProduct(item.slug)">
                  <img [src]="item.imageUrl" [alt]="item.name" />
                  <div class="search-item-meta">
                    <div class="search-item-name">{{ item.name }}</div>
                    <div class="search-item-sub">{{ item.category?.name }} · {{ item.fabric }}</div>
                  </div>
                  <div class="search-item-price">
                    {{ item.salePrice ?? item.price | number }} EGP
                  </div>
                </div>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .nav-fixed-shell {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      z-index: 400;
    }
    .nav-spacer {
      height: 108px;
    }
    .promo-bar {
      background: var(--brand-charcoal);
      color: #f8f3eb;
      font-size: 0.78rem;
      padding: 0.48rem 0;
      max-height: 44px;
      overflow: hidden;
      transition: max-height 0.28s ease, padding 0.28s ease, opacity 0.25s ease;
    }
    .promo-bar.hidden-promo {
      max-height: 0;
      padding: 0;
      opacity: 0;
    }
    .promo-inner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      text-align: center;
    }
    .promo-tag {
      background: var(--brand-gold);
      color: #fff;
      font-weight: 700;
      padding: 0.1rem 0.55rem;
      border-radius: 4px;
      letter-spacing: 0.1em;
      font-size: 0.7rem;
    }
    .promo-inner code {
      background: rgba(255, 255, 255, 0.14);
      padding: 0.1rem 0.45rem;
      border-radius: 4px;
      font-weight: 600;
      color: #ffd97d;
    }
    .site-header {
      background: rgba(250, 237, 223, 0.94);
      position: relative;
      border-bottom: 1px solid rgba(130, 99, 0, 0.14);
      backdrop-filter: blur(14px);
      transition: box-shadow 0.3s ease, background-color 0.3s ease;
    }
    .site-header.scrolled {
      background: rgba(252, 248, 243, 0.96);
      box-shadow: 0 8px 26px rgba(22, 20, 18, 0.08);
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 76px;
      gap: 1rem;
      transition: height 0.25s ease;
    }
    .site-header.scrolled .nav-inner {
      height: 66px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.65rem;
    }
    .brand-logo {
      width: 38px;
      height: 38px;
      object-fit: contain;
    }
    .brand-stack {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }
    .brand-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.65rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: var(--brand-charcoal);
    }
    .brand-sub {
      font-size: 0.56rem;
      letter-spacing: 0.24em;
      color: var(--brand-gold);
      font-weight: 600;
      margin-top: 2px;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.75rem;
    }
    .nav-links a {
      position: relative;
      font-size: 0.82rem;
      font-weight: 500;
      letter-spacing: 0.1em;
      padding: 0.35rem 0;
      color: var(--brand-charcoal);
    }
    .nav-links a::after {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 0;
      height: 2px;
      background: var(--brand-gold);
      transition: width 0.28s var(--ease-luxury);
    }
    .nav-links a:hover,
    .nav-links a.active {
      color: var(--brand-gold);
    }
    .nav-links a:hover::after,
    .nav-links a.active::after {
      width: 100%;
    }
    .admin-pill {
      background: var(--brand-charcoal);
      color: #fff !important;
      padding: 0.34rem 0.8rem !important;
      border-radius: 999px;
      font-size: 0.74rem !important;
    }
    .admin-pill::after {
      display: none !important;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .search-trigger {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      height: 40px;
      padding: 0 0.85rem;
      border-radius: 999px;
      border: 1px solid rgba(22, 20, 18, 0.14);
      background: rgba(255, 255, 255, 0.75);
      color: var(--text-muted);
      font-size: 0.82rem;
      cursor: pointer;
      transition: all 0.22s ease;
    }
    .search-trigger:hover {
      border-color: var(--brand-gold);
      color: var(--brand-charcoal);
      background: #fff;
    }
    .search-trigger kbd {
      background: var(--brand-cream);
      color: var(--brand-gold-dark);
      padding: 0.08rem 0.38rem;
      border-radius: 4px;
      font-size: 0.7rem;
      font-family: inherit;
      font-weight: 600;
    }
    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid rgba(24, 22, 20, 0.12);
      background: rgba(255, 255, 255, 0.75);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--brand-charcoal);
      transition: all 0.22s ease;
      position: relative;
    }
    .icon-btn:hover {
      background: var(--brand-gold);
      color: #fff;
      border-color: var(--brand-gold);
      transform: translateY(-1px);
    }
    .icon-btn.has-saved {
      color: #e11d48;
    }
    .icon-btn.active-heart {
      background: #e11d48;
      border-color: #e11d48;
      color: #fff;
    }
    .icon-btn.has-saved:hover {
      color: #fff;
    }
    .user-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.44rem 0.9rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(130, 99, 0, 0.28);
      font-size: 0.83rem;
      font-weight: 500;
    }
    .user-chip:hover {
      background: var(--brand-gold);
      color: #fff;
    }
    .cart-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: var(--brand-gold);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 700;
      min-width: 19px;
      height: 19px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    }
    .heart-badge {
      background: #e11d48;
    }
    .burger-btn {
      display: none;
    }
    /* Search Modal */
    .search-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(16, 14, 12, 0.74);
      backdrop-filter: blur(6px);
      z-index: 950;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 4rem 1rem 1rem;
    }
    .search-modal {
      background: #fff;
      width: 100%;
      max-width: 680px;
      border-radius: var(--radius-lg);
      padding: 1.65rem;
      box-shadow: var(--shadow-lg);
      animation: modalPop 0.25s var(--ease-luxury);
    }
    .search-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    .search-input-wrap {
      position: relative;
      margin-bottom: 0.85rem;
    }
    .search-ico {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--brand-gold);
    }
    .search-field {
      padding-left: 2.6rem;
      height: 48px;
    }
    .trending-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 1rem;
    }
    .trending-lbl {
      font-size: 0.76rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .trend-chip {
      padding: 0.24rem 0.65rem;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: var(--brand-cream-soft);
      font-size: 0.76rem;
      color: var(--brand-charcoal);
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .trend-chip:hover {
      background: var(--brand-gold);
      color: #fff;
      border-color: var(--brand-gold);
    }
    .search-results {
      max-height: 350px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .search-item {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 0.65rem;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background 0.18s ease, transform 0.18s ease;
    }
    .search-item:hover {
      background: var(--brand-cream-soft);
      transform: translateX(4px);
    }
    .search-item img {
      width: 52px;
      height: 64px;
      object-fit: cover;
      border-radius: 8px;
    }
    .search-item-meta {
      flex: 1;
    }
    .search-item-name {
      font-weight: 600;
      font-size: 0.94rem;
    }
    .search-item-sub {
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .search-item-price {
      font-weight: 600;
      color: var(--brand-gold);
      font-size: 0.92rem;
    }
    .empty-search {
      text-align: center;
      padding: 2rem;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    @media (max-width: 1024px) {
      .search-hint,
      .search-trigger kbd {
        display: none;
      }
      .search-trigger {
        width: 40px;
        padding: 0;
        justify-content: center;
      }
    }
    @media (max-width: 900px) {
      .burger-btn {
        display: inline-flex;
      }
      .user-name {
        display: none;
      }
      .nav-links {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--brand-cream);
        flex-direction: column;
        padding: 1.5rem;
        gap: 1rem;
        border-bottom: 1px solid var(--border-subtle);
        box-shadow: var(--shadow-md);
        display: none;
      }
      .nav-links.open {
        display: flex;
        animation: fadeIn 0.25s ease;
      }
    }
    @media (max-width: 480px) {
      .nav-inner {
        gap: 0.4rem;
        padding: 0 0.75rem;
      }
      .brand {
        gap: 0.4rem;
        min-width: 0;
        flex: 0 1 auto;
      }
      .brand-logo {
        width: 30px;
        height: 30px;
        flex-shrink: 0;
      }
      .brand-name {
        font-size: 1.2rem;
        letter-spacing: 0.1em;
      }
      .brand-sub {
        font-size: 0.46rem;
        letter-spacing: 0.14em;
        white-space: nowrap;
      }
      .nav-actions {
        gap: 0.25rem;
        flex-shrink: 0;
      }
      .nav-actions .icon-btn,
      .search-trigger {
        width: 34px;
        height: 34px;
        flex-shrink: 0;
      }
      .user-chip {
        padding: 0.4rem 0.6rem;
      }
    }
    @media (max-width: 380px) {
      .nav-inner {
        padding: 0 0.6rem;
        gap: 0.3rem;
      }
      .brand-logo {
        width: 26px;
        height: 26px;
      }
      .brand-name {
        font-size: 1.05rem;
        letter-spacing: 0.08em;
      }
      .brand-sub {
        font-size: 0.4rem;
        letter-spacing: 0.1em;
      }
      .nav-actions {
        gap: 0.2rem;
      }
      .nav-actions .icon-btn,
      .search-trigger {
        width: 32px;
        height: 32px;
      }
    }
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  wishlist = inject(WishlistService);
  private api = inject(ApiService);
  private router = inject(Router);

  isScrolled = signal(false);
  mobileOpen = signal(false);
  searchOpen = signal(false);
  searchQuery = '';
  searchResults = signal<Product[]>([]);
  trendingTerms = ['Tuxedo', 'Suit', 'Linen', 'Hoodie', 'Overshirt', 'Oxford'];

  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled.set(window.scrollY > 30);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.openSearch();
    } else if (e.key === 'Escape' && this.searchOpen()) {
      this.closeSearch();
    }
  }

  toggleMobile() {
    this.mobileOpen.update((v) => !v);
  }

  closeMobile() {
    this.mobileOpen.set(false);
  }

  openSearch() {
    this.searchOpen.set(true);
    this.loadSearch(this.searchQuery);
  }

  closeSearch() {
    this.searchOpen.set(false);
  }

  pickTrending(term: string) {
    this.searchQuery = term;
    this.loadSearch(term);
  }

  onSearchInput() {
    this.loadSearch(this.searchQuery);
  }

  private loadSearch(q: string) {
    this.api.getProducts({ search: q }).subscribe((items) => {
      this.searchResults.set(items.slice(0, 8));
    });
  }

  goToProduct(slug: string) {
    this.closeSearch();
    this.router.navigate(['/product', slug]);
  }
}
