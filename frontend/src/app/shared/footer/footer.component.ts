import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-col brand-col" data-aos="fade-up" data-aos-delay="0">
          <h4 class="footer-heading">SIGN UP AND SAVE</h4>
          <p class="footer-text">
            Subscribe to receive private trunk-show invitations, seasonal lookbooks, and exclusive bespoke offers.
          </p>
          <form class="newsletter-form" (ngSubmit)="subscribe()">
            <input
              type="email"
              placeholder="Enter your email"
              [(ngModel)]="email"
              name="newsletterEmail"
              required
            />
            <button type="submit" [disabled]="submitting()" title="Subscribe">
              <i class="fa-regular fa-paper-plane"></i>
            </button>
          </form>
          <div class="social-row">
            <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
            <a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
            <a href="https://x.com" target="_blank" rel="noopener" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
          </div>
        </div>

        <div class="footer-col">
          <h4 class="footer-heading">ATELIER LOCATION</h4>
          <p class="footer-text">007 James Bond Street, Mayfair &amp; Zamalek Boutique, Cairo</p>
          <p class="footer-text" style="margin-top: 0.5rem;">Mon – Sat: 10:00 AM – 9:00 PM</p>
          <p class="footer-text">Sunday: Private Appointments</p>
        </div>

        <div class="footer-col">
          <h4 class="footer-heading">EXPLORE</h4>
          <ul class="footer-links">
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/shop">Ready-to-Wear Shop</a></li>
            <li><a routerLink="/weddings">Wedding Collection</a></li>
            <li><a routerLink="/wishlist">My Wishlist</a></li>
            <li><a routerLink="/services">Bespoke Services</a></li>
            <li><a routerLink="/contact">Lodge an Inquiry</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4 class="footer-heading">CRAFT &amp; CARE</h4>
          <ul class="footer-links">
            <li><a routerLink="/services">Tailoring &amp; Alteration</a></li>
            <li><a routerLink="/services">Made-to-Measure (35 Points)</a></li>
            <li><a routerLink="/services">Made-to-Order</a></li>
            <li><a routerLink="/profile">Saved Measurements</a></li>
            <li><a routerLink="/profile">Track Orders</a></li>
          </ul>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>© {{ year }} TAILOR Bespoke Menswear. Crafted with precision.</span>
        <span>Angular · NestJS · Prisma · PostgreSQL</span>
      </div>
    </footer>
  `,
  styles: `
    .site-footer {
      background: var(--brand-footer);
      color: #e6dfd5;
      padding: 4rem 0 2rem;
      margin-top: 4rem;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1fr 1fr;
      gap: 2.5rem;
    }
    .footer-heading {
      font-family: 'Lexend', sans-serif;
      font-size: 0.82rem;
      font-weight: 600;
      letter-spacing: 0.14em;
      color: #ffffff;
      margin-bottom: 1rem;
    }
    .footer-text {
      font-size: 0.86rem;
      color: #b9b2a8;
      font-weight: 300;
      line-height: 1.65;
    }
    .newsletter-form {
      display: flex;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.3);
      margin-top: 1.1rem;
      padding-bottom: 0.35rem;
    }
    .newsletter-form input {
      flex: 1;
      background: transparent;
      border: none;
      color: #fff;
      font-size: 0.88rem;
      outline: none;
      padding: 0.35rem 0;
    }
    .newsletter-form button {
      background: transparent;
      border: none;
      color: #ffd97d;
      cursor: pointer;
      font-size: 1rem;
      padding: 0.35rem 0.5rem;
    }
    .social-row {
      display: flex;
      gap: 0.9rem;
      margin-top: 1.35rem;
    }
    .social-row a {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.18);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      transition: all 0.2s ease;
    }
    .social-row a:hover {
      background: var(--brand-gold);
      border-color: var(--brand-gold);
    }
    .footer-links {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .footer-links a {
      font-size: 0.86rem;
      color: #b9b2a8;
      font-weight: 300;
    }
    .footer-links a:hover {
      color: #ffd97d;
    }
    .footer-bottom {
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-size: 0.78rem;
      color: #8f887e;
    }
    @media (max-width: 900px) {
      .footer-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    @media (max-width: 560px) {
      .footer-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FooterComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  email = '';
  submitting = signal(false);
  year = new Date().getFullYear();

  subscribe() {
    if (!this.email.trim()) return;
    this.submitting.set(true);
    this.api.subscribeNewsletter(this.email).subscribe({
      next: (res) => {
        this.toast.show(res.message, 'success');
        this.email = '';
        this.submitting.set(false);
      },
      error: () => {
        this.toast.show('Please enter a valid email address', 'error');
        this.submitting.set(false);
      },
    });
  }
}
