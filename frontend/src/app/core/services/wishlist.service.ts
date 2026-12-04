import { Injectable, computed, inject, signal } from '@angular/core';
import { Product } from '../models/models';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private toast = inject(ToastService);

  readonly ids = signal<string[]>(this.load());
  readonly count = computed(() => this.ids().length);

  isSaved(productId: string): boolean {
    return this.ids().includes(productId);
  }

  toggle(product: Product) {
    this.ids.update((list) => {
      const exists = list.includes(product.id);
      const next = exists
        ? list.filter((id) => id !== product.id)
        : [...list, product.id];
      localStorage.setItem('tailor_wishlist', JSON.stringify(next));
      this.toast.show(
        exists
          ? `Removed "${product.name}" from saved items`
          : `Saved "${product.name}" to your wardrobe wishlist`,
        'info',
      );
      return next;
    });
  }

  clear() {
    this.ids.set([]);
    localStorage.removeItem('tailor_wishlist');
    this.toast.show('Wishlist cleared', 'info');
  }

  private load(): string[] {
    try {
      const raw = localStorage.getItem('tailor_wishlist');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }
}
