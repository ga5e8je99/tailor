import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ServiceType } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Hero -->
    <section class="services-hero">
      <div class="services-overlay"></div>
      <div class="container services-hero-inner" data-aos="fade-up">
        <span class="eyebrow">CUSTOM-MADE ATELIER</span>
        <h1 class="serif-heading">Endless Possibilities</h1>
        <p>
          Stop by our boutique or request a private home fitting: tailoring &amp; alterations, made-to-order, and 35-measurement bespoke garments.
        </p>
      </div>
    </section>

    <!-- 3 Services Showcase -->
    <section class="container services-cards">
      <article class="srv-card" data-aos="fade-up" data-aos-delay="50">
        <img src="/images/service-alteration.jpg" alt="Tailoring & Alteration" />
        <div class="srv-body">
          <h3>Tailoring &amp; Alteration</h3>
          <p>
            We pride ourselves on high-end precision tailoring. Alterations for formal ceremonial garments and modern everyday wear with invisible hand-finishing.
          </p>
          <button class="btn btn-outline btn-sm" (click)="selectService('TAILORING_ALTERATION')">
            Book Alteration
          </button>
        </div>
      </article>

      <article class="srv-card" data-aos="fade-up" data-aos-delay="50">
        <img src="/images/service-made-to-order.png" alt="Made-to-Order" />
        <div class="srv-body">
          <h3>Made-to-Order</h3>
          <p>
            Small-batch artisanal production made just for you. Choose your cloth, lapel cut, buttons, and contrast stitching — crafted immediately upon order.
          </p>
          <button class="btn btn-outline btn-sm" (click)="selectService('MADE_TO_ORDER')">
            Customize Garment
          </button>
        </div>
      </article>

      <article class="srv-card" data-aos="fade-up" data-aos-delay="50">
        <img src="/images/service-made-to-measure.jpg" alt="Made-to-Measure" />
        <div class="srv-body">
          <h3>Made-to-Measure (35 Points)</h3>
          <p>
            Built upon our exclusive try-on fitting block using 35 distinct body measurements to sculpt a garment with remarkable posture and drape.
          </p>
          <button class="btn btn-primary btn-sm" (click)="selectService('MADE_TO_MEASURE')">
            Schedule Fitting
          </button>
        </div>
      </article>
    </section>

    <!-- Interactive Appointment Booking -->
    <section class="booking-section" id="bookingForm">
      <div class="container booking-wrap">
        <div class="booking-intro" data-aos="fade-right">
          <span class="section-eyebrow">PRIVATE CONSULTATION</span>
          <h2 class="section-title" style="text-align: left;">Book Your Master Tailor Session</h2>
          <p style="color: var(--text-muted); margin-top: 0.75rem; font-weight: 300;">
            Whether at our flagship showroom, your home, or your executive office, our master tailor brings fabric swatch books and fitting blocks directly to you.
          </p>

          <div class="steps-list">
            <div class="step-item">
              <span class="step-num">01</span>
              <div>
                <strong>Select Service &amp; Location</strong>
                <p>Boutique showroom, home visit, or office consultation.</p>
              </div>
            </div>
            <div class="step-item">
              <span class="step-num">02</span>
              <div>
                <strong>Cloth &amp; Style Curation</strong>
                <p>Choose from Italian Super 130s wool, Egyptian Giza cotton, or Irish linen.</p>
              </div>
            </div>
            <div class="step-item">
              <span class="step-num">03</span>
              <div>
                <strong>35-Measurement Sculpting &amp; Final Trial</strong>
                <p>Precision pattern drafting and guaranteed final fit.</p>
              </div>
            </div>
          </div>
        </div>

        <form class="booking-card" data-aos="fade-left" (ngSubmit)="submitBooking()">
          @if (bookedSuccess()) {
            <div class="success-banner">
              <i class="fa-solid fa-circle-check" style="font-size: 2rem; color: var(--success);"></i>
              <h3>Fitting Appointment Confirmed!</h3>
              <p>Our concierge will contact you shortly to finalize your session details.</p>
              <button type="button" class="btn btn-outline btn-sm" (click)="bookedSuccess.set(false)">
                Book Another Appointment
              </button>
            </div>
          } @else {
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Full Name <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="form.fullName" name="fullName" required />
              </div>
              <div class="form-group">
                <label class="form-label">Phone Number <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="form.phone" name="phone" placeholder="+20 10..." required />
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Email Address <span class="req">*</span></label>
                <input type="email" class="form-control" [(ngModel)]="form.email" name="email" required />
              </div>
              <div class="form-group">
                <label class="form-label">Service Type <span class="req">*</span></label>
                <select class="form-control" [(ngModel)]="form.serviceType" name="serviceType">
                  <option value="MADE_TO_MEASURE">Made-to-Measure (35 Points)</option>
                  <option value="WEDDING_BESPOKE">Wedding Groom Bespoke</option>
                  <option value="MADE_TO_ORDER">Made-to-Order</option>
                  <option value="TAILORING_ALTERATION">Tailoring &amp; Alteration</option>
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Fitting Location</label>
                <select class="form-control" [(ngModel)]="form.locationType" name="locationType">
                  <option value="STORE">Boutique Showroom</option>
                  <option value="HOME_VISIT">Home Visit (Tailor Comes to You)</option>
                  <option value="OFFICE_VISIT">Executive Office Visit</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Garment Type <span class="req">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="form.garmentType"
                  name="garmentType"
                  placeholder="e.g. 3-Piece Wedding Suit, Tuxedo..."
                  required
                />
              </div>
            </div>

            @if (form.locationType !== 'STORE') {
              <div class="form-group">
                <label class="form-label">Visit Address</label>
                <input type="text" class="form-control" [(ngModel)]="form.address" name="address" placeholder="Street, District, City" />
              </div>
            }

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Preferred Date <span class="req">*</span></label>
                <input type="date" class="form-control" [(ngModel)]="form.preferredDate" name="preferredDate" required />
              </div>
              <div class="form-group">
                <label class="form-label">Preferred Time <span class="req">*</span></label>
                <select class="form-control" [(ngModel)]="form.preferredTime" name="preferredTime">
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                  <option value="07:30 PM">07:30 PM</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Fabric Preference &amp; Special Notes</label>
              <textarea
                class="form-control"
                [(ngModel)]="form.notes"
                name="notes"
                placeholder="Preferred color palette, wedding date, or measurement notes..."
              ></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="submitting()">
              {{ submitting() ? 'Scheduling...' : 'Confirm Fitting Appointment' }}
            </button>
          }
        </form>
      </div>
    </section>
  `,
  styles: `
    .services-hero {
      position: relative;
      min-height: 48vh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      background: url('/images/bg-services.jpg') center/cover no-repeat;
      color: #fff;
    }
    .services-overlay {
      position: absolute;
      inset: 0;
      background: rgba(16, 14, 12, 0.65);
    }
    .services-hero-inner {
      position: relative;
      z-index: 2;
      max-width: 680px;
      padding: 4rem 1rem;
    }
    .eyebrow {
      font-size: 0.78rem;
      letter-spacing: 0.2em;
      color: #f6d58e;
      font-weight: 600;
    }
    .services-hero-inner h1 {
      font-size: clamp(2.6rem, 5vw, 4rem);
      margin: 0.4rem 0 0.85rem;
    }
    .services-hero-inner p {
      font-weight: 300;
      color: rgba(255, 255, 255, 0.88);
    }
    .services-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      padding: 4rem 1.25rem;
    }
    .srv-card {
      background: #fff;
      border-radius: var(--radius-lg);
      overflow: hidden;
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      transition: transform 0.35s var(--ease-luxury), box-shadow 0.35s ease;
    }
    .srv-card:hover {
      transform: translateY(-7px);
      box-shadow: var(--shadow-md);
    }
    .srv-card img {
      width: 100%;
      height: 250px;
      object-fit: cover;
    }
    .srv-body {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      flex: 1;
    }
    .srv-body h3 {
      font-size: 1.55rem;
    }
    .srv-body p {
      font-size: 0.9rem;
      color: var(--text-muted);
      font-weight: 300;
      flex: 1;
    }
    .booking-section {
      background: var(--brand-cream-soft);
      padding: 4.5rem 0;
      border-top: 1px solid var(--border-subtle);
    }
    .booking-wrap {
      display: grid;
      grid-template-columns: 1fr 1.25fr;
      gap: 3rem;
      align-items: start;
    }
    .steps-list {
      margin-top: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .step-item {
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }
    .step-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--brand-gold);
      background: var(--brand-cream);
      width: 42px;
      height: 42px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .step-item p {
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .booking-card {
      background: #fff;
      padding: 2rem;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-md);
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .success-banner {
      text-align: center;
      padding: 2.5rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
    }
    @media (max-width: 900px) {
      .booking-wrap {
        grid-template-columns: 1fr;
      }
      .form-row-2 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ServicesComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  submitting = signal(false);
  bookedSuccess = signal(false);

  form = {
    fullName: '',
    email: '',
    phone: '',
    serviceType: 'MADE_TO_MEASURE' as ServiceType,
    locationType: 'STORE',
    address: '',
    preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    preferredTime: '05:00 PM',
    garmentType: '3-Piece Bespoke Suit',
    notes: '',
  };

  ngOnInit() {
    const u = this.auth.user();
    if (u) {
      this.form.fullName = `${u.firstName} ${u.lastName}`.trim();
      this.form.email = u.email;
      this.form.phone = u.phone || '';
      this.form.address = u.address || '';
    }
  }

  selectService(type: ServiceType) {
    this.form.serviceType = type;
    document.getElementById('bookingForm')?.scrollIntoView({ behavior: 'smooth' });
  }

  submitBooking() {
    if (!this.form.fullName || !this.form.email || !this.form.phone) {
      this.toast.show('Please fill in all required contact fields', 'error');
      return;
    }
    this.submitting.set(true);
    this.api.createAppointment(this.form).subscribe({
      next: () => {
        this.submitting.set(false);
        this.bookedSuccess.set(true);
        this.toast.show('Bespoke fitting appointment scheduled!');
      },
      error: () => {
        this.submitting.set(false);
        this.toast.show('Could not submit booking. Please check inputs.', 'error');
      },
    });
  }
}
