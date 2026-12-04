import { Injectable, signal } from '@angular/core';
import { Product } from '../models/models';

@Injectable({ providedIn: 'root' })
export class QuickViewService {
  readonly product = signal<Product | null>(null);

  open(p: Product) {
    this.product.set(p);
  }

  close() {
    this.product.set(null);
  }
}
