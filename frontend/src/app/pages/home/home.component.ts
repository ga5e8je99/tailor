import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, Product } from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-overlay"></div>
      <div class="container hero-content">
        <span class="hero-eyebrow" data-aos="fade-down" data-aos-delay="50">
          <i class="fa-solid fa-scissors"></i> SAVILE ROW HERITAGE · MODERN EGYPTIAN CRAFT
        </span>
        <h1 class="hero-title" data-aos="fade-up" data-aos-delay="120">
          LOOK YOUR BEST<br />
          <span>FOR YOUR SPECIAL DAY</span>
        </h1>
        <p class="hero-desc" data-aos="fade-up" data-aos-delay="220">
          From ceremonial wedding tuxedos sculpted with 35 body measurements to elevated casual overshirts — tailored exclusively around your silhouette.
        </p>
        <div class="hero-ctas" data-aos="fade-up" data-aos-delay="320">
          <a routerLink="/shop" class="btn btn-primary btn-lg">
            Explore New Arrivals <i class="fa-solid fa-arrow-right"></i>
          </a>
          <a routerLink="/services" class="btn btn-hero-outline btn-lg">
            <i class="fa-regular fa-calendar-check"></i> Book Bespoke Fitting
          </a>
        </div>

        <div class="hero-stats" data-aos="fade-up" data-aos-delay="420">
          <div class="h-stat">
            <strong>35+</strong>
            <span>Precision Measurements</span>
          </div>
          <div class="h-divider"></div>
          <div class="h-stat">
            <strong>100%</strong>
            <span>Guaranteed Final Fit</span>
          </div>
          <div class="h-divider"></div>
          <div class="h-stat">
            <strong>Home / Office</strong>
            <span>Private Tailor Visits</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Luxury Atelier Marquee -->
    <div class="atelier-marquee" aria-hidden="true">
      <div class="marquee-track">
        <span>BESPOKE SUITS</span><span>◆</span>
        <span>35-POINT MEASUREMENTS</span><span>◆</span>
        <span>WEDDING TUXEDOS</span><span>◆</span>
        <span>ITALIAN SUPER 130S WOOL</span><span>◆</span>
        <span>EGYPTIAN GIZA COTTON</span><span>◆</span>
        <span>COMPLIMENTARY ALTERATIONS</span><span>◆</span>
        <span>BESPOKE SUITS</span><span>◆</span>
        <span>35-POINT MEASUREMENTS</span><span>◆</span>
        <span>WEDDING TUXEDOS</span><span>◆</span>
        <span>ITALIAN SUPER 130S WOOL</span><span>◆</span>
        <span>EGYPTIAN GIZA COTTON</span><span>◆</span>
        <span>COMPLIMENTARY ALTERATIONS</span><span>◆</span>
      </div>
    </div>

    <!-- Featured Products -->
    <section class="section-block container">
      <div class="section-header" data-aos="fade-up">
        <span class="section-eyebrow">CURATED ESSENTIALS</span>
        <h2 class="section-title">Featured Products</h2>
        <p class="section-subtitle">
          Handpicked seasonal pieces tailored from breathable linen, brushed cotton, and fine Oxford weaves.
        </p>
      </div>

      @if (loading()) {
        <div class="featured-grid">
          @for (sk of [1, 2, 3, 4, 5]; track sk) {
            <div class="skeleton-card">
              <div class="skeleton-box skeleton-card-img"></div>
              <div class="skeleton-card-lines">
                <div class="skeleton-box" style="height: 12px; width: 45%;"></div>
                <div class="skeleton-box" style="height: 18px; width: 80%;"></div>
                <div class="skeleton-box" style="height: 16px; width: 38%;"></div>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="featured-grid">
          @for (prod of featuredProducts(); track prod.id; let idx = $index) {
            <app-product-card [product]="prod" [aosDelay]="idx * 80" />
          }
        </div>
      }

      <div style="text-align: center; margin-top: 2.5rem;" data-aos="fade-up">
        <a routerLink="/shop" class="btn btn-outline btn-lg">
          View Full Collection <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    </section>

    <!-- Bespoke Journey Strip -->
    <section class="journey-section">
      <div class="container">
        <div class="section-header" data-aos="fade-up">
          <span class="section-eyebrow">THE ATELIER EXPERIENCE</span>
          <h2 class="section-title">How Bespoke Tailoring Works</h2>
        </div>
        <div class="journey-grid">
          <div class="journey-card" data-aos="fade-right" data-aos-delay="50">
            <div class="j-num">01</div>
            <h3>Choose Cloth &amp; Silhouette</h3>
            <p>Browse ready-to-wear online or invite our master tailor to your home with curated Italian &amp; Egyptian cloth books.</p>
          </div>
          <div class="journey-card" data-aos="fade-up" data-aos-delay="150">
            <div class="j-num">02</div>
            <h3>35-Point Body Sculpting</h3>
            <p>We record your posture, shoulder slope, and fit preference once — saved safely in your digital TAILOR profile forever.</p>
          </div>
          <div class="journey-card" data-aos="fade-left" data-aos-delay="250">
            <div class="j-num">03</div>
            <h3>Hand-Finished Delivery</h3>
            <p>Every lapel, buttonhole, and hem is hand-inspected and delivered in a protective garment bag with complimentary adjustments.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Made-to-Order Banner -->
    <section class="mto-banner">
      <div class="mto-overlay"></div>
      <div class="container mto-content" data-aos="zoom-in">
        <span class="hero-eyebrow">SMALL-BATCH ATELIER</span>
        <h2 class="serif-heading mto-title">Made-To-Order &amp; Groom Tuxedos</h2>
        <p>Select your wool weight, peak or shawl lapel, Bemberg lining, and custom monogram — crafted from scratch for an unmistakable presence.</p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <a routerLink="/services" class="btn btn-primary btn-lg">Schedule Private Fitting</a>
          <a routerLink="/weddings" class="btn btn-hero-outline btn-lg">Wedding Collection</a>
        </div>
      </div>
    </section>

    <!-- Shop Collection Categories -->
    <section class="section-block container">
      <div class="section-header" data-aos="fade-up">
        <span class="section-eyebrow">BROWSE BY WARDROBE</span>
        <h2 class="section-title">Shop Collection</h2>
        <p class="section-subtitle">Explore every category of formal ceremony attire and refined everyday menswear.</p>
      </div>

      <div class="categories-grid">
        @for (cat of categories(); track cat.id; let idx = $index) {
          <a
            [routerLink]="['/shop']"
            [queryParams]="{ category: cat.slug }"
            class="cat-card"
            data-aos="fade-up"
            [attr.data-aos-delay]="(idx % 3) * 100"
          >
            <img [src]="cat.imageUrl" [alt]="cat.name" loading="lazy" />
            <div class="cat-gradient">
              @if (cat._count?.products) {
                <span class="cat-count">{{ cat._count?.products }} Styles</span>
              }
              <div class="cat-name">{{ cat.name }}</div>
              <span class="cat-explore">Explore Collection <i class="fa-solid fa-arrow-right"></i></span>
            </div>
          </a>
        }
      </div>
    </section>

    <!-- Client Testimonials -->
    <section class="testimonials-section">
      <div class="container">
        <div class="section-header" data-aos="fade-up">
          <span class="section-eyebrow">GENTLEMEN'S REVIEWS</span>
          <h2 class="section-title">Trusted by Grooms &amp; Executives</h2>
        </div>

        <div class="testi-grid">
          <blockquote class="testi-card" data-aos="fade-up" data-aos-delay="50">
            <div class="stars">★★★★★</div>
            <p>"The master tailor visited my home in New Cairo, took 35 measurements, and delivered a midnight three-piece wedding tuxedo that fit like a second skin."</p>
            <footer>— <strong>Karim Mansour</strong> · Wedding Groom</footer>
          </blockquote>
          <blockquote class="testi-card" data-aos="fade-up" data-aos-delay="150">
            <div class="stars">★★★★★</div>
            <p>"Having my measurements saved inside my TAILOR account makes ordering crisp Giza cotton shirts and blazers effortless."</p>
            <footer>— <strong>Youssef Nabil</strong> · Managing Partner</footer>
          </blockquote>
          <blockquote class="testi-card" data-aos="fade-up" data-aos-delay="250">
            <div class="stars">★★★★★</div>
            <p>"Unmatched attention to lapel roll and fabric drape. Their linen overshirts and travel hoodies are my go-to for every flight."</p>
            <footer>— <strong>Tarek El-Sherif</strong> · Architect</footer>
          </blockquote>
        </div>
      </div>
    </section>

    <!-- Bespoke Pillars -->
    <section class="pillars-section">
      <div class="container pillars-grid">
        <div class="pillar-card" data-aos="fade-up" data-aos-delay="50">
          <div class="pillar-icon"><img src="/images/icon-quality.png" alt="Quality" /></div>
          <h3>Guaranteed Quality</h3>
          <p>Our objective is to design and tailor a made-to-measure suit with a guaranteed fit, ensuring comfort, style, and class wherever you go.</p>
        </div>
        <div class="pillar-card" data-aos="fade-up" data-aos-delay="150">
          <div class="pillar-icon"><img src="/images/icon-custom.png" alt="Customisability" /></div>
          <h3>Full Customisability</h3>
          <p>Every detail identifies your personal signature — from lapel width and button stance to horn buttons and breathable linings.</p>
        </div>
        <div class="pillar-card" data-aos="fade-up" data-aos-delay="250">
          <div class="pillar-icon"><img src="/images/icon-convenience.png" alt="Convenience" /></div>
          <h3>Doorstep Convenience</h3>
          <p>We bring our bespoke suit tailoring service directly to your home, office, or wedding venue to fit seamlessly into your schedule.</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero {
      position: relative;
      min-height: 78vh;
      display: flex;
      align-items: center;
      background: url('/images/bg-hero.svg') center/cover no-repeat;
      color: #fff;
    }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        100deg,
        rgba(14, 12, 10, 0.88) 0%,
        rgba(14, 12, 10, 0.54) 55%,
        rgba(14, 12, 10, 0.25) 100%
      );
    }
    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 780px;
      padding: 5.5rem 1.25rem;
    }
    .hero-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.76rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #f6d58e;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .hero-title {
      font-size: clamp(2.8rem, 6vw, 4.8rem);
      line-height: 1.05;
      font-weight: 700;
      margin-bottom: 1.2rem;
    }
    .hero-title span {
      color: #faeddf;
    }
    .hero-desc {
      font-size: 1.04rem;
      color: rgba(255, 255, 255, 0.86);
      font-weight: 300;
      max-width: 575px;
      margin-bottom: 2.2rem;
    }
    .hero-ctas {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .btn-hero-outline {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.55);
      backdrop-filter: blur(6px);
    }
    .btn-hero-outline:hover {
      background: #fff;
      color: var(--brand-charcoal);
    }
    .hero-stats {
      margin-top: 3.2rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.18);
      display: inline-flex;
      align-items: center;
      gap: 1.75rem;
      flex-wrap: wrap;
    }
    .h-stat {
      display: flex;
      flex-direction: column;
    }
    .h-stat strong {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.55rem;
      color: #f6d58e;
      line-height: 1.1;
    }
    .h-stat span {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.78);
      font-weight: 300;
    }
    .h-divider {
      width: 1px;
      height: 32px;
      background: rgba(255, 255, 255, 0.22);
    }
    /* Marquee */
    .atelier-marquee {
      background: var(--brand-charcoal);
      color: #e9dcc9;
      padding: 0.85rem 0;
      overflow: hidden;
      border-bottom: 1px solid rgba(217, 175, 59, 0.25);
    }
    .marquee-track {
      display: flex;
      gap: 2rem;
      width: max-content;
      font-size: 0.76rem;
      letter-spacing: 0.22em;
      font-weight: 500;
      animation: marquee 28s linear infinite;
    }
    .marquee-track span:nth-child(even) {
      color: var(--brand-gold-light);
    }
    .section-block {
      padding: 5rem 1.25rem;
    }
    .featured-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
      gap: 1.45rem;
    }
    /* Journey */
    .journey-section {
      background: var(--brand-cream-soft);
      padding: 4.5rem 0;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
    }
    .journey-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1.75rem;
    }
    .journey-card {
      background: #fff;
      padding: 2rem 1.75rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      transition: transform 0.3s var(--ease-luxury), box-shadow 0.3s ease;
    }
    .journey-card:hover {
      transform: translateY(-5px);
      box-shadow: var(--shadow-md);
    }
    .j-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 2.3rem;
      font-weight: 700;
      color: var(--brand-gold);
      line-height: 1;
      margin-bottom: 0.75rem;
    }
    .journey-card h3 {
      font-size: 1.45rem;
      margin-bottom: 0.5rem;
    }
    .journey-card p {
      font-size: 0.88rem;
      color: var(--text-muted);
      font-weight: 300;
    }
    /* Made to Order */
    .mto-banner {
      position: relative;
      min-height: 460px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: url('/images/banner-made-to-order.jpg') center/cover fixed no-repeat;
      color: #fff;
      padding: 4.5rem 1.25rem;
    }
    .mto-overlay {
      position: absolute;
      inset: 0;
      background: rgba(16, 14, 12, 0.66);
    }
    .mto-content {
      position: relative;
      z-index: 2;
      max-width: 680px;
    }
    .mto-title {
      font-size: clamp(2.3rem, 4.5vw, 3.5rem);
      margin-bottom: 0.85rem;
    }
    .mto-content p {
      font-weight: 300;
      color: rgba(255, 255, 255, 0.88);
      margin-bottom: 2rem;
    }
    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
      gap: 1.5rem;
    }
    .cat-card {
      position: relative;
      border-radius: var(--radius-lg);
      overflow: hidden;
      aspect-ratio: 4 / 3;
      box-shadow: var(--shadow-sm);
    }
    .cat-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s var(--ease-luxury);
    }
    .cat-card:hover img {
      transform: scale(1.08);
    }
    .cat-gradient {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(16, 14, 12, 0.88) 0%, rgba(16, 14, 12, 0.14) 60%, transparent 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 1.6rem;
      color: #fff;
    }
    .cat-count {
      align-self: flex-start;
      background: rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(6px);
      padding: 0.18rem 0.65rem;
      border-radius: 999px;
      font-size: 0.72rem;
      margin-bottom: 0.5rem;
    }
    .cat-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.9rem;
      font-weight: 700;
    }
    .cat-explore {
      font-size: 0.8rem;
      color: #f6d58e;
      margin-top: 0.2rem;
      transition: transform 0.25s ease;
    }
    .cat-card:hover .cat-explore {
      transform: translateX(6px);
    }
    /* Testimonials */
    .testimonials-section {
      background: var(--brand-charcoal);
      color: #fff;
      padding: 5rem 0;
    }
    .testimonials-section .section-title {
      color: #fff;
    }
    .testi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }
    .testi-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: var(--radius-md);
      padding: 1.85rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .stars {
      color: #f6d58e;
      letter-spacing: 3px;
      font-size: 0.95rem;
    }
    .testi-card p {
      font-size: 0.92rem;
      font-weight: 300;
      color: rgba(255, 255, 255, 0.88);
      line-height: 1.7;
      flex: 1;
    }
    .testi-card footer {
      font-size: 0.8rem;
      color: #d3c7b4;
    }
    /* Pillars */
    .pillars-section {
      background: var(--brand-cream-soft);
      border-top: 1px solid var(--border-subtle);
      padding: 4.5rem 0;
    }
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
      gap: 2rem;
      text-align: center;
    }
    .pillar-card {
      padding: 2rem 1.65rem;
      background: #fff;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      transition: transform 0.3s var(--ease-luxury), box-shadow 0.3s ease;
    }
    .pillar-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-md);
    }
    .pillar-icon {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: var(--brand-cream);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.1rem;
    }
    .pillar-icon img {
      width: 34px;
      height: 34px;
      object-fit: contain;
    }
    .pillar-card h3 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }
    .pillar-card p {
      font-size: 0.88rem;
      color: var(--text-muted);
      font-weight: 300;
    }
    @media (max-width: 640px) {
      .h-divider {
        display: none;
      }
      .mto-banner {
        background-attachment: scroll;
      }
    }
  `,
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);
  private aos = inject(AosService);

  featuredProducts = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.api.getProducts({ featured: true }).subscribe({
      next: (prods) => {
        this.featuredProducts.set(prods);
        this.loading.set(false);
        this.aos.refresh();
      },
      error: () => this.loading.set(false),
    });

    this.api.getCategories().subscribe((cats) => {
      this.categories.set(cats);
      this.aos.refresh();
    });
  }
}
