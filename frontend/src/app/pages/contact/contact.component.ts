import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container contact-page fade-in">
      <div class="contact-hero-grid">
        <div class="contact-image-card" data-aos="fade-right">
          <img src="/images/contact-tailor.png" alt="Master Tailor Consultation" />
        </div>
        <div class="contact-copy" data-aos="fade-left">
          <span class="section-eyebrow">LODGE AN INQUIRY</span>
          <h1 class="section-title" style="text-align: left;">Where Style Meets Convenience</h1>
          <p class="lead-p">
            Your tailor will meet you at your home, office, or preferred venue. Our collaborative process gives you complete creative control in crafting a garment tailored exclusively for you.
          </p>

          <div class="info-cards">
            <div class="info-item">
              <i class="fa-solid fa-location-dot"></i>
              <div>
                <strong>Flagship Showroom</strong>
                <p>007 James Bond Street, London &amp; Zamalek Atelier, Cairo</p>
              </div>
            </div>
            <div class="info-item">
              <i class="fa-solid fa-clock"></i>
              <div>
                <strong>Atelier Hours</strong>
                <p>Mon – Sat: 10:00 AM – 9:00 PM · Sun: Private Fittings</p>
              </div>
            </div>
            <div class="info-item">
              <i class="fa-solid fa-phone-volume"></i>
              <div>
                <strong>Direct Concierge</strong>
                <p>+20 100 000 0007 · concierge&#64;tailor.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Section -->
      <div class="inquiry-box" data-aos="fade-up">
        <div class="section-header" style="margin-bottom: 1.75rem;">
          <span class="section-eyebrow">DIRECT MESSAGE</span>
          <h2 class="section-title">Send a Message to Our Atelier</h2>
        </div>

        <form class="inquiry-form" (ngSubmit)="sendMessage()">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Full Name <span class="req">*</span></label>
              <input type="text" class="form-control" [(ngModel)]="form.fullName" name="fullName" placeholder="Your full name" required />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address <span class="req">*</span></label>
              <input type="email" class="form-control" [(ngModel)]="form.email" name="email" placeholder="you@example.com" required />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Mobile Number <span class="req">*</span></label>
              <input type="text" class="form-control" [(ngModel)]="form.phone" name="phone" placeholder="+20 10..." required />
            </div>
            <div class="form-group">
              <label class="form-label">Subject</label>
              <input type="text" class="form-control" [(ngModel)]="form.subject" name="subject" placeholder="Wedding package, custom suit, order question..." />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Your Message <span class="req">*</span></label>
            <textarea class="form-control" [(ngModel)]="form.message" name="message" placeholder="Tell us how our tailors can assist you..." required></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" [disabled]="sending()">
            {{ sending() ? 'Sending...' : 'Send Message' }} <i class="fa-regular fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: `
    .contact-page {
      padding-top: 3rem;
    }
    .contact-hero-grid {
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 3rem;
      align-items: center;
      margin-bottom: 4rem;
    }
    .contact-image-card {
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-md);
    }
    .contact-image-card img {
      width: 100%;
      object-fit: cover;
    }
    .lead-p {
      margin-top: 1rem;
      color: var(--text-muted);
      font-weight: 300;
      line-height: 1.75;
    }
    .info-cards {
      margin-top: 1.75rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .info-item {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
      padding: 1rem 1.15rem;
      border-radius: var(--radius-sm);
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      transition: transform 0.25s ease, border-color 0.25s ease;
    }
    .info-item:hover {
      transform: translateX(6px);
      border-color: var(--brand-gold);
    }
    .info-item i {
      color: var(--brand-gold);
      font-size: 1.15rem;
      margin-top: 3px;
    }
    .info-item p {
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .inquiry-box {
      max-width: 780px;
      margin: 0 auto;
      background: #fff;
      padding: 2.5rem;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-md);
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    @media (max-width: 860px) {
      .contact-hero-grid,
      .grid-2 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ContactComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  sending = signal(false);

  form = {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  };

  ngOnInit() {
    const u = this.auth.user();
    if (u) {
      this.form.fullName = `${u.firstName} ${u.lastName}`.trim();
      this.form.email = u.email;
      this.form.phone = u.phone || '';
    }
  }

  sendMessage() {
    if (!this.form.fullName || !this.form.email || !this.form.phone || this.form.message.length < 5) {
      this.toast.show('Please complete all required fields (message min 5 chars)', 'error');
      return;
    }
    this.sending.set(true);
    this.api.sendContactInquiry(this.form).subscribe({
      next: () => {
        this.sending.set(false);
        this.toast.show('Thank you! Your inquiry has been received by our atelier.');
        this.form.subject = '';
        this.form.message = '';
      },
      error: () => {
        this.sending.set(false);
        this.toast.show('Failed to send message. Please verify your email.', 'error');
      },
    });
  }
}
