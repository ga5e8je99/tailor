import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="auth-card" data-aos="zoom-in">
        <div class="auth-visual-pane">
          <div>
            <span class="badge badge-gold">JOIN TAILOR</span>
            <h3 class="serif-heading" style="font-size: 2rem; margin-top: 0.75rem;">
              Save your 35-point profile once. Order effortlessly forever.
            </h3>
          </div>
        </div>

        <div class="auth-form-pane">
          <h1 class="serif-heading" style="font-size: 2.1rem;">Welcome to TAILOR</h1>
          <p class="auth-sub">Create your client account for bespoke fittings &amp; order tracking.</p>

          <form (ngSubmit)="submit()">
            <div class="row-2">
              <div class="form-group">
                <label class="form-label">First Name <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="firstName" name="firstName" required />
              </div>
              <div class="form-group">
                <label class="form-label">Last Name <span class="req">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="lastName" name="lastName" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Email Address <span class="req">*</span></label>
              <input type="email" class="form-control" [(ngModel)]="email" name="email" required />
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input type="text" class="form-control" [(ngModel)]="phone" name="phone" placeholder="+20 10..." />
            </div>

            <div class="row-2">
              <div class="form-group">
                <label class="form-label">Password <span class="req">*</span></label>
                <input type="password" class="form-control" [(ngModel)]="password" name="password" minlength="6" required />
              </div>
              <div class="form-group">
                <label class="form-label">Confirm Password <span class="req">*</span></label>
                <input type="password" class="form-control" [(ngModel)]="confirmPassword" name="confirmPassword" required />
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 0.5rem;" [disabled]="loading()">
              {{ loading() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <p class="switch-auth">
            Already have an account? <a routerLink="/login">Sign in here</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: `
    .auth-shell {
      min-height: calc(100vh - 110px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2.5rem 1.25rem;
      background: var(--brand-cream-soft);
    }
    .auth-card {
      width: 100%;
      max-width: 960px;
      background: #fff;
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: grid;
      grid-template-columns: 0.9fr 1.1fr;
      box-shadow: var(--shadow-lg);
      border: 1px solid var(--border-subtle);
    }
    .auth-visual-pane {
      background: linear-gradient(to top, rgba(16, 14, 12, 0.85), rgba(16, 14, 12, 0.25)),
        url('/images/bg-hero.svg') center/cover no-repeat;
      display: flex;
      align-items: flex-end;
      padding: 2.5rem;
      color: #fff;
    }
    .auth-form-pane {
      padding: 2.5rem;
    }
    .auth-sub {
      font-size: 0.88rem;
      color: var(--text-muted);
      margin: 0.3rem 0 1.4rem;
      font-weight: 300;
    }
    .row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.9rem;
    }
    .switch-auth {
      margin-top: 1.35rem;
      text-align: center;
      font-size: 0.88rem;
    }
    .switch-auth a {
      color: var(--brand-gold);
      font-weight: 600;
    }
    @media (max-width: 820px) {
      .auth-card,
      .row-2 {
        grid-template-columns: 1fr;
      }
      .auth-visual-pane {
        display: none;
      }
    }
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  firstName = '';
  lastName = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';
  loading = signal(false);

  submit() {
    if (this.password.length < 6) {
      this.toast.show('Password must be at least 6 characters', 'error');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.toast.show('Passwords do not match', 'error');
      return;
    }
    this.loading.set(true);
    this.auth
      .register({
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        phone: this.phone || undefined,
        password: this.password,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.toast.show(`Welcome to TAILOR, ${res.user.firstName}!`);
          this.router.navigate(['/profile']);
        },
        error: (err) => {
          this.loading.set(false);
          this.toast.show(err?.error?.message || 'Registration failed', 'error');
        },
      });
  }
}
