import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="auth-card" data-aos="zoom-in">
        <div class="auth-form-pane">
          <a routerLink="/" class="auth-brand">
            <img src="/images/logo.ico" alt="TAILOR" />
            <span>TAILOR</span>
          </a>

          <h1 class="serif-heading" style="font-size: 2.2rem;">Welcome Back</h1>
          <p class="auth-sub">Sign in to access your saved measurements, bespoke appointments, and orders.</p>

          <!-- Quick Demo Credentials -->
          <div class="demo-bar">
            <span>Quick Fill:</span>
            <button type="button" class="demo-btn" (click)="fillDemo('customer')">Demo Customer</button>
            <button type="button" class="demo-btn" (click)="fillDemo('admin')">Demo Admin</button>
          </div>

          <form (ngSubmit)="submit()">
            <div class="form-group">
              <label class="form-label">Email Address <span class="req">*</span></label>
              <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="you@tailor.com" required />
            </div>

            <div class="form-group">
              <label class="form-label">Password <span class="req">*</span></label>
              <div class="pw-wrap">
                <input
                  [type]="showPw() ? 'text' : 'password'"
                  class="form-control"
                  [(ngModel)]="password"
                  name="password"
                  minlength="6"
                  placeholder="••••••••"
                  required
                />
                <button type="button" class="pw-eye" (click)="showPw.set(!showPw())" aria-label="Toggle password">
                  <i [class]="showPw() ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'"></i>
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 0.5rem;" [disabled]="loading()">
              {{ loading() ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <p class="switch-auth">
            Don't have an account? <a routerLink="/register">Create Account</a>
          </p>
        </div>

        <div class="auth-visual-pane">
          <div class="visual-quote">
            <span class="badge badge-gold">BESPOKE HERITAGE</span>
            <h3 class="serif-heading">"Elegance is not standing out, but being remembered."</h3>
          </div>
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
      max-width: 940px;
      background: #fff;
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      box-shadow: var(--shadow-lg);
      border: 1px solid var(--border-subtle);
    }
    .auth-form-pane {
      padding: 2.75rem;
    }
    .auth-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      margin-bottom: 1.5rem;
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.45rem;
      font-weight: 700;
      letter-spacing: 0.12em;
    }
    .auth-brand img {
      width: 32px;
      height: 32px;
    }
    .auth-sub {
      font-size: 0.88rem;
      color: var(--text-muted);
      margin: 0.35rem 0 1.35rem;
      font-weight: 300;
    }
    .demo-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      padding: 0.6rem 0.85rem;
      background: var(--brand-cream-soft);
      border: 1px dashed rgba(130, 99, 0, 0.35);
      border-radius: var(--radius-sm);
      margin-bottom: 1.25rem;
      font-size: 0.78rem;
    }
    .demo-btn {
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      border: 1px solid var(--brand-gold);
      background: #fff;
      color: var(--brand-gold-dark);
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
    }
    .demo-btn:hover {
      background: var(--brand-gold);
      color: #fff;
    }
    .pw-wrap {
      position: relative;
    }
    .pw-wrap input {
      padding-right: 2.75rem;
    }
    .pw-eye {
      position: absolute;
      right: 0.65rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 4px;
    }
    .switch-auth {
      margin-top: 1.5rem;
      text-align: center;
      font-size: 0.88rem;
    }
    .switch-auth a {
      color: var(--brand-gold);
      font-weight: 600;
    }
    .auth-visual-pane {
      background: linear-gradient(to top, rgba(16, 14, 12, 0.85), rgba(16, 14, 12, 0.2)),
        url('/images/bg-hero.svg') center/cover no-repeat;
      display: flex;
      align-items: flex-end;
      padding: 2.5rem;
      color: #fff;
    }
    .visual-quote h3 {
      font-size: 1.85rem;
      margin-top: 0.75rem;
      line-height: 1.25;
    }
    @media (max-width: 820px) {
      .auth-card {
        grid-template-columns: 1fr;
      }
      .auth-visual-pane {
        display: none;
      }
    }
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  email = '';
  password = '';
  loading = signal(false);
  showPw = signal(false);

  fillDemo(role: 'admin' | 'customer') {
    if (role === 'admin') {
      this.email = 'admin@tailor.com';
      this.password = 'Admin123!';
    } else {
      this.email = 'customer@tailor.com';
      this.password = 'Customer123!';
    }
  }

  submit() {
    if (!this.email || !this.password) return;
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.show(`Welcome back, ${res.user.firstName}!`);
        this.router.navigate([res.user.role === 'ADMIN' ? '/admin' : '/profile']);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.show(err?.error?.message || 'Invalid email or password', 'error');
      },
    });
  }
}
