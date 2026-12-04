import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import AOS from 'aos';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AosService {
  private router = inject(Router);
  private initialized = false;

  init() {
    if (this.initialized) return;
    this.initialized = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      delay: 0,
      disable: prefersReduced,
    });

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        setTimeout(() => {
          AOS.refreshHard();
        }, 120);
      });
  }

  refresh() {
    setTimeout(() => {
      AOS.refreshHard();
    }, 80);
  }
}
