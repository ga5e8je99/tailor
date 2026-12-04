import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AdminStats,
  AppointmentStatus,
  Category,
  ContactInquiry,
  InquiryStatus,
  Order,
  OrderStatus,
  Product,
  TailoringAppointment,
} from '../../core/models/models';
import { AosService } from '../../core/services/aos.service';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container admin-page fade-in">
      <div class="admin-head">
        <div>
          <span class="section-eyebrow">ATELIER COMMAND CENTER</span>
          <h1 class="serif-heading" style="font-size: 2.3rem;">TAILOR Admin Dashboard</h1>
        </div>
        <button class="btn btn-primary btn-sm" (click)="openNewProduct()">
          <i class="fa-solid fa-plus"></i> Add New Product
        </button>
      </div>

      <!-- KPI Cards -->
      @if (stats(); as st) {
        <div class="kpi-grid">
          <div class="kpi-card" data-aos="fade-up" data-aos-delay="0">
            <div class="kpi-ico"><i class="fa-solid fa-coins"></i></div>
            <span class="kpi-label">Total Revenue</span>
            <strong class="kpi-val">{{ st.totalRevenue | number }} EGP</strong>
          </div>
          <div class="kpi-card" data-aos="fade-up" data-aos-delay="70">
            <div class="kpi-ico"><i class="fa-solid fa-box-open"></i></div>
            <span class="kpi-label">Orders (Pending)</span>
            <strong class="kpi-val">{{ st.totalOrders }} <small>({{ st.pendingOrders }} pending)</small></strong>
          </div>
          <div class="kpi-card" data-aos="fade-up" data-aos-delay="140">
            <div class="kpi-ico"><i class="fa-solid fa-scissors"></i></div>
            <span class="kpi-label">Bespoke Fittings</span>
            <strong class="kpi-val">{{ st.totalAppointments }} <small>({{ st.pendingAppointments }} new)</small></strong>
          </div>
          <div class="kpi-card" data-aos="fade-up" data-aos-delay="210">
            <div class="kpi-ico"><i class="fa-solid fa-shirt"></i></div>
            <span class="kpi-label">Catalog Products</span>
            <strong class="kpi-val">{{ st.totalProducts }}</strong>
          </div>
          <div class="kpi-card" data-aos="fade-up" data-aos-delay="280">
            <div class="kpi-ico"><i class="fa-solid fa-envelope-open-text"></i></div>
            <span class="kpi-label">Unread Inquiries</span>
            <strong class="kpi-val">{{ st.newInquiries }}</strong>
          </div>
        </div>
      }

      <!-- Admin Navigation Tabs -->
      <div class="admin-tabs">
        <button [class.active]="activeTab() === 'orders'" (click)="activeTab.set('orders')">
          Orders ({{ orders().length }})
        </button>
        <button [class.active]="activeTab() === 'products'" (click)="activeTab.set('products')">
          Products ({{ products().length }})
        </button>
        <button [class.active]="activeTab() === 'appointments'" (click)="activeTab.set('appointments')">
          Fitting Appointments ({{ appointments().length }})
        </button>
        <button [class.active]="activeTab() === 'inquiries'" (click)="activeTab.set('inquiries')">
          Contact Inquiries ({{ inquiries().length }})
        </button>
      </div>

      <!-- Orders Management -->
      @if (activeTab() === 'orders') {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (ord of orders(); track ord.id) {
                <tr>
                  <td><strong>{{ ord.orderNumber }}</strong></td>
                  <td>
                    <div>{{ ord.customerName }}</div>
                    <small>{{ ord.customerPhone }} · {{ ord.city }}</small>
                  </td>
                  <td>
                    @for (it of ord.items; track it.id) {
                      <div style="font-size: 0.8rem;">{{ it.quantity }}× {{ it.product.name }} ({{ it.selectedSize }})</div>
                    }
                  </td>
                  <td><strong>{{ ord.total | number }} EGP</strong></td>
                  <td>{{ ord.createdAt | date: 'shortDate' }}</td>
                  <td>
                    <select
                      class="form-control status-select"
                      [ngModel]="ord.status"
                      (ngModelChange)="changeOrderStatus(ord.id, $event)"
                    >
                      @for (st of orderStatuses; track st) {
                        <option [value]="st">{{ st }}</option>
                      }
                    </select>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Products Management -->
      @if (activeTab() === 'products') {
        @if (showProductModal()) {
          <form class="product-form-card" (ngSubmit)="saveProduct()">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h3 class="serif-heading" style="font-size: 1.6rem;">
                {{ editingId() ? 'Edit Garment' : 'Create New Garment' }}
              </h3>
              <button type="button" class="btn btn-ghost btn-sm" (click)="showProductModal.set(false)">Cancel</button>
            </div>

            <div class="grid-3">
              <div class="form-group">
                <label class="form-label">Product Name *</label>
                <input type="text" class="form-control" [(ngModel)]="prodForm.name" name="pname" required />
              </div>
              <div class="form-group">
                <label class="form-label">Category *</label>
                <select class="form-control" [(ngModel)]="prodForm.categoryId" name="pcat" required>
                  @for (c of categories(); track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Fabric *</label>
                <input type="text" class="form-control" [(ngModel)]="prodForm.fabric" name="pfab" placeholder="Wool, Cotton, Linen..." required />
              </div>
              <div class="form-group">
                <label class="form-label">Base Price (EGP) *</label>
                <input type="number" class="form-control" [(ngModel)]="prodForm.price" name="pprice" required />
              </div>
              <div class="form-group">
                <label class="form-label">Sale Price (EGP)</label>
                <input type="number" class="form-control" [(ngModel)]="prodForm.salePrice" name="psale" />
              </div>
              <div class="form-group">
                <label class="form-label">Image Path *</label>
                <input type="text" class="form-control" [(ngModel)]="prodForm.imageUrl" name="pimg" placeholder="/images/prod-savile-navy-suit.jpg" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Description *</label>
              <textarea class="form-control" [(ngModel)]="prodForm.description" name="pdesc" required></textarea>
            </div>

            <div style="display: flex; gap: 1.5rem; margin-bottom: 1rem;">
              <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.88rem;">
                <input type="checkbox" [(ngModel)]="prodForm.isFeatured" name="pfeat" /> Featured on Home
              </label>
              <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.88rem;">
                <input type="checkbox" [(ngModel)]="prodForm.isWedding" name="pwed" /> Wedding Collection
              </label>
            </div>

            <button type="submit" class="btn btn-primary">
              {{ editingId() ? 'Save Changes' : 'Create Product' }}
            </button>
          </form>
        }

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Garment</th>
                <th>Category</th>
                <th>Fabric</th>
                <th>Price</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of products(); track p.id) {
                <tr>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                      <img [src]="p.imageUrl" [alt]="p.name" style="width: 42px; height: 50px; object-fit: cover; border-radius: 6px;" />
                      <strong>{{ p.name }}</strong>
                    </div>
                  </td>
                  <td>{{ p.category?.name }}</td>
                  <td>{{ p.fabric }}</td>
                  <td>
                    {{ p.salePrice ?? p.price | number }} EGP
                  </td>
                  <td>
                    @if (p.isFeatured) { <span class="badge badge-gold">Featured</span> }
                    @if (p.isWedding) { <span class="badge badge-dark" style="margin-left: 4px;">Wedding</span> }
                  </td>
                  <td>
                    <div style="display: flex; gap: 0.4rem;">
                      <button class="btn btn-ghost btn-sm" (click)="editProduct(p)">Edit</button>
                      <button class="btn btn-ghost btn-sm" style="color: var(--danger);" (click)="removeProduct(p.id)">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Appointments Management -->
      @if (activeTab() === 'appointments') {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Service &amp; Location</th>
                <th>Garment</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (apt of appointments(); track apt.id) {
                <tr>
                  <td>
                    <strong>{{ apt.fullName }}</strong>
                    <div><small>{{ apt.phone }} · {{ apt.email }}</small></div>
                  </td>
                  <td>
                    <div>{{ apt.serviceType }}</div>
                    <small>{{ apt.locationType }} {{ apt.address ? '— ' + apt.address : '' }}</small>
                  </td>
                  <td>{{ apt.garmentType }}</td>
                  <td>{{ apt.preferredDate | date: 'mediumDate' }} · {{ apt.preferredTime }}</td>
                  <td>
                    <select
                      class="form-control status-select"
                      [ngModel]="apt.status"
                      (ngModelChange)="changeAppointmentStatus(apt.id, $event)"
                    >
                      @for (st of appointmentStatuses; track st) {
                        <option [value]="st">{{ st }}</option>
                      }
                    </select>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Contact Inquiries -->
      @if (activeTab() === 'inquiries') {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>Subject &amp; Message</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (inq of inquiries(); track inq.id) {
                <tr>
                  <td>
                    <strong>{{ inq.fullName }}</strong>
                    <div><small>{{ inq.email }} · {{ inq.phone }}</small></div>
                  </td>
                  <td>
                    @if (inq.subject) { <div><strong>{{ inq.subject }}</strong></div> }
                    <div style="font-size: 0.85rem; color: var(--text-muted); max-width: 440px;">{{ inq.message }}</div>
                  </td>
                  <td>{{ inq.createdAt | date: 'shortDate' }}</td>
                  <td>
                    <select
                      class="form-control status-select"
                      [ngModel]="inq.status"
                      (ngModelChange)="changeInquiryStatus(inq.id, $event)"
                    >
                      @for (st of inquiryStatuses; track st) {
                        <option [value]="st">{{ st }}</option>
                      }
                    </select>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: `
    .admin-page {
      padding-top: 2.5rem;
    }
    .admin-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .kpi-card {
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      transition: transform 0.25s var(--ease-luxury), box-shadow 0.25s ease;
    }
    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-sm);
    }
    .kpi-ico {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--brand-cream);
      color: var(--brand-gold);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.35rem;
      font-size: 1rem;
    }
    .kpi-label {
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }
    .kpi-val {
      font-size: 1.45rem;
      color: var(--brand-charcoal);
    }
    .kpi-val small {
      font-size: 0.8rem;
      font-weight: 400;
      color: var(--brand-gold);
    }
    .admin-tabs {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-subtle);
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .admin-tabs button {
      padding: 0.7rem 1.2rem;
      border: none;
      background: transparent;
      cursor: pointer;
      font-weight: 500;
      border-bottom: 3px solid transparent;
      color: var(--text-muted);
    }
    .admin-tabs button.active {
      color: var(--brand-gold);
      border-bottom-color: var(--brand-gold);
      font-weight: 600;
    }
    .table-wrap {
      background: #fff;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow-x: auto;
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }
    .data-table th,
    .data-table td {
      padding: 0.9rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-subtle);
      vertical-align: middle;
    }
    .data-table th {
      background: var(--surface-alt);
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .status-select {
      padding: 0.35rem 0.6rem;
      font-size: 0.8rem;
      min-width: 135px;
    }
    .product-form-card {
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }
  `,
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private aos = inject(AosService);

  activeTab = signal<'orders' | 'products' | 'appointments' | 'inquiries'>('orders');

  stats = signal<AdminStats | null>(null);
  orders = signal<Order[]>([]);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  appointments = signal<TailoringAppointment[]>([]);
  inquiries = signal<ContactInquiry[]>([]);

  showProductModal = signal(false);
  editingId = signal<string | null>(null);

  prodForm = {
    name: '',
    categoryId: '',
    fabric: 'Wool',
    price: 1500,
    salePrice: undefined as number | undefined,
    imageUrl: '/images/prod-savile-navy-suit.jpg',
    description: '',
    isFeatured: false,
    isWedding: false,
  };

  orderStatuses: OrderStatus[] = [
    'PENDING',
    'CONFIRMED',
    'TAILORING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ];
  appointmentStatuses: AppointmentStatus[] = [
    'PENDING',
    'CONFIRMED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
  ];
  inquiryStatuses: InquiryStatus[] = ['NEW', 'READ', 'RESOLVED'];

  ngOnInit() {
    this.refreshAll();
  }

  refreshAll() {
    this.api.getAdminStats().subscribe((s) => {
      this.stats.set(s);
      this.aos.refresh();
    });
    this.api.getAllOrders().subscribe((o) => this.orders.set(o));
    this.api.getProducts({ includeInactive: true }).subscribe((p) => this.products.set(p));
    this.api.getCategories().subscribe((c) => {
      this.categories.set(c);
      if (c.length > 0 && !this.prodForm.categoryId) {
        this.prodForm.categoryId = c[0].id;
      }
    });
    this.api.getAllAppointments().subscribe((a) => this.appointments.set(a));
    this.api.getAllInquiries().subscribe((i) => this.inquiries.set(i));
  }

  changeOrderStatus(id: string, status: OrderStatus) {
    this.api.updateOrderStatus(id, status).subscribe(() => {
      this.toast.show(`Order status updated to ${status}`);
      this.refreshAll();
    });
  }

  changeAppointmentStatus(id: string, status: AppointmentStatus) {
    this.api.updateAppointmentStatus(id, status).subscribe(() => {
      this.toast.show(`Appointment updated to ${status}`);
      this.refreshAll();
    });
  }

  changeInquiryStatus(id: string, status: InquiryStatus) {
    this.api.updateInquiryStatus(id, status).subscribe(() => {
      this.toast.show(`Inquiry marked as ${status}`);
      this.refreshAll();
    });
  }

  openNewProduct() {
    this.editingId.set(null);
    this.prodForm = {
      name: '',
      categoryId: this.categories()[0]?.id || '',
      fabric: 'Wool',
      price: 1500,
      salePrice: undefined,
      imageUrl: '/images/prod-savile-navy-suit.jpg',
      description: '',
      isFeatured: false,
      isWedding: false,
    };
    this.activeTab.set('products');
    this.showProductModal.set(true);
  }

  editProduct(p: Product) {
    this.editingId.set(p.id);
    this.prodForm = {
      name: p.name,
      categoryId: p.categoryId,
      fabric: p.fabric,
      price: p.price,
      salePrice: p.salePrice ?? undefined,
      imageUrl: p.imageUrl,
      description: p.description,
      isFeatured: p.isFeatured,
      isWedding: p.isWedding,
    };
    this.showProductModal.set(true);
  }

  saveProduct() {
    const id = this.editingId();
    const obs = id
      ? this.api.updateProduct(id, this.prodForm)
      : this.api.createProduct(this.prodForm);

    obs.subscribe({
      next: () => {
        this.toast.show(id ? 'Product updated!' : 'New product added!');
        this.showProductModal.set(false);
        this.refreshAll();
      },
      error: () => this.toast.show('Error saving product', 'error'),
    });
  }

  removeProduct(id: string) {
    this.api.deleteProduct(id).subscribe({
      next: () => {
        this.toast.show('Product deleted');
        this.refreshAll();
      },
      error: () => this.toast.show('Cannot delete product linked to existing orders', 'error'),
    });
  }
}
