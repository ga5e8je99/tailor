import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container checkout-page fade-in">
      @if (placedOrder(); as ord) {
        <div class="confirmation-card">
          <i class="fa-solid fa-circle-check success-ico"></i>
          <span class="badge badge-gold">ORDER CONFIRMED</span>
          <h1 class="serif-heading" style="font-size: 2.6rem; margin-top: 0.5rem;">
            Thank You, {{ ord.customerName }}!
          </h1>
          <p style="color: var(--text-muted); max-width: 520px; margin: 0.5rem auto 1.5rem;">
            Your order <strong>{{ ord.orderNumber }}</strong> has been registered in our atelier queue.
          </p>
          <div class="ord-summary-pill">
            <div>Total Paid / Due: <strong>{{ ord.total | number }} EGP</strong></div>
            <div>Status: <span class="badge badge-warning">{{ ord.status }}</span></div>
          </div>
          <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1.75rem;">
            <a routerLink="/profile" class="btn btn-primary">Track My Order</a>
            <a routerLink="/shop" class="btn btn-outline">Continue Shopping</a>
          </div>
        </div>
      } @else if (cart.items().length === 0) {
        <div class="confirmation-card">
          <h2 class="serif-heading" style="font-size: 2.2rem;">Your Tailoring Bag is Empty</h2>
          <p style="color: var(--text-muted); margin: 0.5rem 0 1.5rem;">Add garments from our collection before checking out.</p>
          <a routerLink="/shop" class="btn btn-primary">Explore Collection</a>
        </div>
      } @else {
        <!-- Visual Checkout Stepper -->
        <div class="checkout-stepper" data-aos="fade-down">
          <div class="c-step done"><span>1</span> Bag Reviewed</div>
          <div class="c-line done"></div>
          <div class="c-step active"><span>2</span> Shipping &amp; Payment</div>
          <div class="c-line"></div>
          <div class="c-step"><span>3</span> Order Confirmed</div>
        </div>

        <h1 class="section-title" style="text-align: left; margin-bottom: 1.75rem;">Checkout &amp; Delivery</h1>

        <div class="checkout-grid">
          <form class="shipping-card" data-aos="fade-right" (ngSubmit)="placeOrder()">
            <h3 class="serif-heading" style="font-size: 1.6rem; margin-bottom: 1.25rem;">Recipient &amp; Delivery Address</h3>

            <div class="row-2">
              <div class="form-group">
                <label class="form-label">Full Name <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="form.customerName" name="customerName" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email Address <span class="req">*</span></label>
                <input type="email" class="form-control" [(ngModel)]="form.customerEmail" name="customerEmail" required />
              </div>
            </div>

            <div class="row-2">
              <div class="form-group">
                <label class="form-label">Mobile Number <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="form.customerPhone" name="customerPhone" placeholder="+20 10..." required />
              </div>
              <div class="form-group">
                <label class="form-label">City <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="form.city" name="city" placeholder="Cairo, Alexandria, Giza..." required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Detailed Shipping Address <span class="req">*</span></label>
              <input type="text" class="form-control" [(ngModel)]="form.shippingAddress" name="shippingAddress" placeholder="Building, Street, District" required />
            </div>

            <div class="form-group">
              <label class="form-label">Payment Method</label>
              <select class="form-control" [(ngModel)]="form.paymentMethod" name="paymentMethod">
                <option value="CASH_ON_DELIVERY">Cash on Delivery (COD)</option>
                <option value="CARD_ON_DELIVERY">POS Card Machine on Delivery</option>
                <option value="ATELIER_PICKUP">Pay at Boutique Pickup</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Delivery or Tailoring Instructions</label>
              <textarea class="form-control" [(ngModel)]="form.notes" name="notes" placeholder="Preferred delivery window or garment bag request..."></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="submitting()">
              {{ submitting() ? 'Processing Order...' : 'Complete Order (' + (finalTotal() | number) + ' EGP)' }}
            </button>
          </form>

          <!-- Order Summary -->
          <aside class="summary-card" data-aos="fade-left">
            <h3 class="serif-heading" style="font-size: 1.55rem; margin-bottom: 1rem;">Order Summary</h3>

            <div class="summary-items">
              @for (item of cart.items(); track $index) {
                <div class="s-item">
                  <img [src]="item.selectedImageUrl || item.product.imageUrl" [alt]="item.product.name" />
                  <div style="flex: 1;">
                    <div style="font-weight: 600; font-size: 0.9rem;">{{ item.product.name }}</div>
                    <div style="font-size: 0.78rem; color: var(--text-muted);">
                      Qty: {{ item.quantity }} · {{ item.selectedSize }} · {{ item.selectedColor }}
                    </div>
                  </div>
                  <div style="font-weight: 600; font-size: 0.9rem;">
                    {{ (item.product.salePrice ?? item.product.price) * item.quantity | number }} EGP
                  </div>
                </div>
              }
            </div>

            <div class="promo-row">
              <input
                type="text"
                class="form-control"
                placeholder="Promo code (MEGA10)"
                [(ngModel)]="promoInput"
              />
              <button type="button" class="btn btn-outline btn-sm" (click)="applyPromo()">Apply</button>
            </div>

            <div class="totals-box">
              <div class="t-line">
                <span>Subtotal</span>
                <span>{{ cart.subtotal() | number }} EGP</span>
              </div>
              @if (discount() > 0) {
                <div class="t-line" style="color: var(--success);">
                  <span>Discount ({{ appliedCode() }})</span>
                  <span>−{{ discount() | number }} EGP</span>
                </div>
              }
              <div class="t-line">
                <span>Shipping</span>
                <span style="color: var(--success);">Complimentary</span>
              </div>
              <div class="t-line total-final">
                <span>Total</span>
                <span>{{ finalTotal() | number }} EGP</span>
              </div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .checkout-page {
      padding-top: 2.5rem;
    }
    .checkout-stepper {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      margin-bottom: 2.25rem;
      flex-wrap: wrap;
    }
    .c-step {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.84rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .c-step span {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--surface-alt);
      border: 1px solid var(--border-subtle);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.76rem;
      font-weight: 700;
    }
    .c-step.done span {
      background: var(--success);
      border-color: var(--success);
      color: #fff;
    }
    .c-step.active {
      color: var(--brand-charcoal);
      font-weight: 600;
    }
    .c-step.active span {
      background: var(--brand-gold);
      border-color: var(--brand-gold);
      color: #fff;
    }
    .c-line {
      width: 48px;
      height: 2px;
      background: var(--border-subtle);
    }
    .c-line.done {
      background: var(--success);
    }
    .checkout-grid {
      display: grid;
      grid-template-columns: 1.35fr 0.95fr;
      gap: 2.25rem;
      align-items: start;
    }
    .shipping-card,
    .summary-card,
    .confirmation-card {
      background: #fff;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 2rem;
      box-shadow: var(--shadow-sm);
    }
    .confirmation-card {
      max-width: 640px;
      margin: 2rem auto;
      text-align: center;
      padding: 3rem 2rem;
    }
    .success-ico {
      font-size: 3.2rem;
      color: var(--success);
      display: block;
      margin-bottom: 1rem;
    }
    .ord-summary-pill {
      display: inline-flex;
      gap: 1.5rem;
      padding: 0.85rem 1.5rem;
      border-radius: var(--radius-sm);
      background: var(--brand-cream-soft);
      border: 1px solid var(--border-subtle);
      font-size: 0.9rem;
    }
    .row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .summary-items {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      margin-bottom: 1.25rem;
    }
    .s-item {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }
    .s-item img {
      width: 54px;
      height: 66px;
      object-fit: cover;
      border-radius: 6px;
    }
    .promo-row {
      display: flex;
      gap: 0.5rem;
      padding: 1rem 0;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
    }
    .totals-box {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      font-size: 0.92rem;
    }
    .t-line {
      display: flex;
      justify-content: space-between;
    }
    .total-final {
      margin-top: 0.5rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border-subtle);
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--brand-charcoal);
    }
    @media (max-width: 900px) {
      .checkout-grid,
      .row-2 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class CheckoutComponent implements OnInit {
  cart = inject(CartService);
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  promoInput = 'MEGA10';
  appliedCode = signal<string>('');
  submitting = signal(false);
  placedOrder = signal<Order | null>(null);

  discount = computed(() => {
    const code = this.appliedCode();
    if (code === 'MEGA10' || code === 'TAILOR10') {
      return Math.round(this.cart.subtotal() * 0.1);
    }
    return 0;
  });

  finalTotal = computed(() => Math.max(0, this.cart.subtotal() - this.discount()));

  form = {
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    city: 'Cairo',
    shippingAddress: '',
    paymentMethod: 'CASH_ON_DELIVERY',
    notes: '',
  };

  ngOnInit() {
    const u = this.auth.user();
    if (u) {
      this.form.customerName = `${u.firstName} ${u.lastName}`.trim();
      this.form.customerEmail = u.email;
      this.form.customerPhone = u.phone || '';
      this.form.city = u.city || 'Cairo';
      this.form.shippingAddress = u.address || '';
    }
  }

  applyPromo() {
    const clean = this.promoInput.trim().toUpperCase();
    if (clean === 'MEGA10' || clean === 'TAILOR10') {
      this.appliedCode.set(clean);
      this.toast.show('10% MEGA SALE discount applied!');
    } else {
      this.toast.show('Invalid promo code. Try MEGA10', 'error');
    }
  }

  placeOrder() {
    if (
      !this.form.customerName ||
      !this.form.customerEmail ||
      !this.form.customerPhone ||
      !this.form.shippingAddress
    ) {
      this.toast.show('Please fill in all shipping details', 'error');
      return;
    }

    this.submitting.set(true);
    this.api
      .createOrder({
        ...this.form,
        promoCode: this.appliedCode() || undefined,
        items: this.cart.items().map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          selectedSize: i.selectedSize,
          selectedColor: i.selectedColor,
          customNotes: i.customNotes,
        })),
      })
      .subscribe({
        next: (order) => {
          this.submitting.set(false);
          this.placedOrder.set(order);
          this.cart.clearCart();
          this.toast.show(`Order ${order.orderNumber} placed!`);
        },
        error: () => {
          this.submitting.set(false);
          this.toast.show('Could not place order. Please check your details.', 'error');
        },
      });
  }
}
