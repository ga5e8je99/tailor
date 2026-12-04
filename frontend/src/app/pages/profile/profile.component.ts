import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  MeasurementProfile,
  Order,
  OrderStatus,
  TailoringAppointment,
} from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container profile-page fade-in">
      <div class="profile-header">
        <div>
          <span class="section-eyebrow">CLIENT PORTAL</span>
          <h1 class="serif-heading" style="font-size: 2.4rem;">
            {{ auth.user()?.firstName }} {{ auth.user()?.lastName }}
          </h1>
          <p style="color: var(--text-muted); font-size: 0.9rem;">{{ auth.user()?.email }}</p>
        </div>
        <div style="display: flex; gap: 0.75rem;">
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="btn btn-dark btn-sm"><i class="fa-solid fa-crown"></i> Admin Dashboard</a>
          }
          <button class="btn btn-outline btn-sm" (click)="auth.logout()">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs-bar">
        <button [class.active]="tab() === 'orders'" (click)="tab.set('orders')">
          <i class="fa-solid fa-box-open"></i> My Orders ({{ orders().length }})
        </button>
        <button [class.active]="tab() === 'measurements'" (click)="tab.set('measurements')">
          <i class="fa-solid fa-ruler-combined"></i> My 35-Point Measurements
        </button>
        <button [class.active]="tab() === 'appointments'" (click)="tab.set('appointments')">
          <i class="fa-regular fa-calendar-check"></i> Fitting Appointments ({{ appointments().length }})
        </button>
      </div>

      <!-- Orders Tab -->
      @if (tab() === 'orders') {
        <div class="tab-panel">
          @if (orders().length === 0) {
            <div class="empty-card">
              <p>You haven't placed any orders yet.</p>
              <a routerLink="/shop" class="btn btn-primary btn-sm">Browse Collection</a>
            </div>
          } @else {
            @for (ord of orders(); track ord.id; let idx = $index) {
              <div class="order-card" data-aos="fade-up" [attr.data-aos-delay]="idx * 80">
                <div class="order-top">
                  <div>
                    <strong>{{ ord.orderNumber }}</strong>
                    <span class="muted-date"> · {{ ord.createdAt | date: 'mediumDate' }}</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <span class="badge badge-gold">{{ ord.status }}</span>
                    <strong>{{ ord.total | number }} EGP</strong>
                  </div>
                </div>
                @if (ord.status !== 'CANCELLED') {
                  <div class="status-track">
                    @for (step of statusFlow; track step; let si = $index) {
                      <div class="st-node" [class.reached]="statusIndex(ord.status) >= si">
                        <span class="st-dot"></span>
                        <span class="st-lbl">{{ step }}</span>
                      </div>
                    }
                  </div>
                }
                <div class="order-items-row">
                  @for (it of ord.items; track it.id) {
                    <div class="mini-item">
                      <img [src]="it.product.imageUrl" [alt]="it.product.name" />
                      <div>
                        <div style="font-weight: 500; font-size: 0.88rem;">{{ it.product.name }}</div>
                        <div style="font-size: 0.76rem; color: var(--text-muted);">
                          Qty {{ it.quantity }} · Size {{ it.selectedSize }}
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          }
        </div>
      }

      <!-- Measurements Tab -->
      @if (tab() === 'measurements') {
        <form class="tab-panel card-box" (ngSubmit)="saveMeasurements()">
          <h3 class="serif-heading" style="font-size: 1.7rem; margin-bottom: 0.35rem;">Bespoke Body Measurement Profile</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1.5rem;">
            Saved measurements (in cm) are automatically referenced by our tailors when you select "Custom Fit".
          </p>

          <div class="m-grid">
            <div class="form-group">
              <label class="form-label">Neck (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.neck" name="neck" />
            </div>
            <div class="form-group">
              <label class="form-label">Chest (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.chest" name="chest" />
            </div>
            <div class="form-group">
              <label class="form-label">Waist (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.waist" name="waist" />
            </div>
            <div class="form-group">
              <label class="form-label">Hips (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.hips" name="hips" />
            </div>
            <div class="form-group">
              <label class="form-label">Shoulder Width (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.shoulder" name="shoulder" />
            </div>
            <div class="form-group">
              <label class="form-label">Sleeve Length (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.sleeveLength" name="sleeveLength" />
            </div>
            <div class="form-group">
              <label class="form-label">Jacket Length (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.jacketLength" name="jacketLength" />
            </div>
            <div class="form-group">
              <label class="form-label">Trouser Outseam (cm)</label>
              <input type="number" step="0.5" class="form-control" [(ngModel)]="measurements.trouserLength" name="trouserLength" />
            </div>
            <div class="form-group">
              <label class="form-label">Height (cm)</label>
              <input type="number" class="form-control" [(ngModel)]="measurements.height" name="height" />
            </div>
            <div class="form-group">
              <label class="form-label">Weight (kg)</label>
              <input type="number" class="form-control" [(ngModel)]="measurements.weight" name="weight" />
            </div>
            <div class="form-group">
              <label class="form-label">Fit Silhouette</label>
              <select class="form-control" [(ngModel)]="measurements.fitPreference" name="fitPreference">
                <option value="Slim Fit">Slim Fit</option>
                <option value="Tailored Fit">Tailored Fit</option>
                <option value="Regular Fit">Regular Fit</option>
                <option value="Relaxed Fit">Relaxed Fit</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Posture &amp; Tailoring Notes</label>
            <textarea class="form-control" [(ngModel)]="measurements.notes" name="notes" placeholder="e.g. Watch allowance on left cuff, natural shoulder slope..."></textarea>
          </div>

          <button type="submit" class="btn btn-primary">Save Measurement Profile</button>
        </form>
      }

      <!-- Appointments Tab -->
      @if (tab() === 'appointments') {
        <div class="tab-panel">
          @if (appointments().length === 0) {
            <div class="empty-card">
              <p>No bespoke fitting sessions booked yet.</p>
              <a routerLink="/services" class="btn btn-primary btn-sm">Schedule Tailor Visit</a>
            </div>
          } @else {
            @for (apt of appointments(); track apt.id) {
              <div class="order-card">
                <div class="order-top">
                  <div>
                    <strong>{{ apt.garmentType }}</strong>
                    <span class="muted-date"> · {{ apt.serviceType }} ({{ apt.locationType }})</span>
                  </div>
                  <span class="badge badge-gold">{{ apt.status }}</span>
                </div>
                <p style="font-size: 0.86rem; color: var(--text-muted); margin-top: 0.4rem;">
                  Date: <strong>{{ apt.preferredDate | date: 'mediumDate' }}</strong> at <strong>{{ apt.preferredTime }}</strong>
                  @if (apt.notes) {
                    <span> — "{{ apt.notes }}"</span>
                  }
                </p>
              </div>
            }
          }
        </div>
      }
    </div>
  `,
  styles: `
    .profile-page {
      padding-top: 2.5rem;
    }
    .profile-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .tabs-bar {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1.75rem;
      flex-wrap: wrap;
    }
    .tabs-bar button {
      padding: 0.75rem 1.25rem;
      border: none;
      background: transparent;
      font-weight: 500;
      font-size: 0.9rem;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      color: var(--text-muted);
    }
    .tabs-bar button.active {
      color: var(--brand-gold);
      border-bottom-color: var(--brand-gold);
      font-weight: 600;
    }
    .card-box,
    .order-card,
    .empty-card {
      background: #fff;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.5rem;
      margin-bottom: 1rem;
    }
    .empty-card {
      text-align: center;
      padding: 3rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
    }
    .order-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.85rem;
    }
    .muted-date {
      color: var(--text-muted);
      font-size: 0.84rem;
    }
    .order-items-row {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--border-subtle);
    }
    .status-track {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 0.4rem;
      margin: 0.9rem 0 1rem;
      padding: 0.75rem;
      background: var(--brand-cream-soft);
      border-radius: 10px;
    }
    .st-node {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.3rem;
      opacity: 0.4;
    }
    .st-node.reached {
      opacity: 1;
    }
    .st-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: var(--border-subtle);
    }
    .st-node.reached .st-dot {
      background: var(--brand-gold);
      box-shadow: 0 0 0 4px rgba(130, 99, 0, 0.16);
    }
    .st-lbl {
      font-size: 0.68rem;
      font-weight: 600;
      text-align: center;
    }
    .mini-item {
      display: flex;
      gap: 0.65rem;
      align-items: center;
    }
    .mini-item img {
      width: 44px;
      height: 54px;
      object-fit: cover;
      border-radius: 6px;
    }
    .m-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
      gap: 1rem;
    }
  `,
})
export class ProfileComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private aos = inject(AosService);

  statusFlow: OrderStatus[] = ['PENDING', 'CONFIRMED', 'TAILORING', 'SHIPPED', 'DELIVERED'];

  statusIndex(st: OrderStatus): number {
    return this.statusFlow.indexOf(st);
  }

  tab = signal<'orders' | 'measurements' | 'appointments'>('orders');
  orders = signal<Order[]>([]);
  appointments = signal<TailoringAppointment[]>([]);

  measurements: MeasurementProfile = {
    fitPreference: 'Tailored Fit',
  };

  ngOnInit() {
    this.api.getMyOrders().subscribe((o) => {
      this.orders.set(o);
      this.aos.refresh();
    });
    this.api.getMyAppointments().subscribe((a) => {
      this.appointments.set(a);
      this.aos.refresh();
    });
    this.api.getMeasurements().subscribe((m) => {
      if (m) this.measurements = { ...m };
    });
  }

  saveMeasurements() {
    this.api.saveMeasurements(this.measurements).subscribe({
      next: (saved) => {
        this.measurements = saved;
        this.toast.show('35-point measurement profile saved!');
      },
      error: () => this.toast.show('Failed to save measurements', 'error'),
    });
  }
}
