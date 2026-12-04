import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '../models/models';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(this.loadCart());
  readonly isOpen = signal<boolean>(false);

  readonly itemCount = computed(() =>
    this.items().reduce((acc, item) => acc + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this.items().reduce(
      (acc, item) =>
        acc + (item.product.salePrice ?? item.product.price) * item.quantity,
      0,
    ),
  );

  constructor(private toast: ToastService) {}

  openDrawer() {
    this.isOpen.set(true);
  }

  closeDrawer() {
    this.isOpen.set(false);
  }

  addToCart(
    product: Product,
    quantity = 1,
    selectedSize = product.sizes?.[0] || 'L',
    selectedColor = product.colorVariants?.[0]?.name || product.colors?.[0] || 'Default',
    customNotes?: string,
    selectedImageUrl?: string,
  ) {
    const resolvedImage =
      selectedImageUrl ||
      product.colorVariants?.find((v) => v.name === selectedColor)?.imageUrl ||
      product.imageUrl;

    this.items.update((current) => {
      const idx = current.findIndex(
        (i) =>
          i.product.id === product.id &&
          i.selectedSize === selectedSize &&
          i.selectedColor === selectedColor,
      );
      let updated: CartItem[];
      if (idx > -1) {
        updated = current.map((item, index) =>
          index === idx
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      } else {
        updated = [
          ...current,
          {
            product,
            quantity,
            selectedSize,
            selectedColor,
            selectedImageUrl: resolvedImage,
            customNotes,
          },
        ];
      }
      this.saveCart(updated);
      return updated;
    });

    this.toast.show(`Added "${product.name}" — ${selectedColor} (${selectedSize}) to your bag`);
    this.isOpen.set(true);
  }

  updateQuantity(index: number, delta: number) {
    this.items.update((current) => {
      const updated = current
        .map((item, i) =>
          i === index ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0);
      this.saveCart(updated);
      return updated;
    });
  }

  removeItem(index: number) {
    this.items.update((current) => {
      const updated = current.filter((_, i) => i !== index);
      this.saveCart(updated);
      return updated;
    });
  }

  clearCart() {
    this.items.set([]);
    localStorage.removeItem('tailor_cart');
  }

  private saveCart(items: CartItem[]) {
    localStorage.setItem('tailor_cart', JSON.stringify(items));
  }

  private loadCart(): CartItem[] {
    try {
      const raw = localStorage.getItem('tailor_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}
