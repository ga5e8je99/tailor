import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AosService } from './core/services/aos.service';
import { ToastService } from './core/services/toast.service';
import { CartDrawerComponent } from './shared/cart-drawer/cart-drawer.component';
import { FooterComponent } from './shared/footer/footer.component';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { QuickViewModalComponent } from './shared/quick-view-modal/quick-view-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    CartDrawerComponent,
    QuickViewModalComponent,
  ],
  template: `
    <!-- Top Scroll Progress Bar -->
    <div class="scroll-progress-track">
      <div class="scroll-progress-bar" [style.width.%]="scrollProgress()"></div>
    </div>

    <app-navbar />
    <app-cart-drawer />
    <app-quick-view-modal />

    <main style="min-height: 70vh;">
      <router-outlet />
    </main>

    <app-footer />

    <!-- Back To Top Floating Button -->
    @if (showBackToTop()) {
      <button
        type="button"
        class="back-to-top"
        (click)="scrollToTop()"
        aria-label="Scroll back to top"
        title="Back to top"
      >
        <i class="fa-solid fa-arrow-up"></i>
      </button>
    }

    <!-- Global Toast Stack -->
    <div class="toast-stack">
      @for (t of toast.toasts(); track t.id) {
        <div
          class="toast-item"
          [class.toast-error]="t.type === 'error'"
          [class.toast-success]="t.type === 'success'"
        >
          <span>{{ t.text }}</span>
          <button
            style="background:none;border:none;color:#fff;cursor:pointer;opacity:0.7;"
            (click)="toast.dismiss(t.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class AppComponent implements OnInit {
  toast = inject(ToastService);
  private aos = inject(AosService);

  scrollProgress = signal(0);
  showBackToTop = signal(false);

  ngOnInit() {
    this.aos.init();
  }

  @HostListener('window:scroll')
  onScroll() {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    this.scrollProgress.set(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    this.showBackToTop.set(scrollTop > 420);
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
