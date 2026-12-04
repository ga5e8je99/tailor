import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  AdminStats,
  AppointmentStatus,
  Category,
  ContactInquiry,
  InquiryStatus,
  MeasurementProfile,
  Order,
  OrderStatus,
  Product,
  TailoringAppointment,
  User,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // Categories & Products
  getCategories() {
    return this.http.get<Category[]>('/api/categories');
  }

  getProducts(filters?: {
    search?: string;
    categories?: string[];
    fabrics?: string[];
    featured?: boolean;
    wedding?: boolean;
    sort?: string;
    includeInactive?: boolean;
  }) {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.categories?.length)
      params = params.set('categories', filters.categories.join(','));
    if (filters?.fabrics?.length)
      params = params.set('fabrics', filters.fabrics.join(','));
    if (filters?.featured) params = params.set('featured', 'true');
    if (filters?.wedding) params = params.set('wedding', 'true');
    if (filters?.sort) params = params.set('sort', filters.sort);
    if (filters?.includeInactive) params = params.set('includeInactive', 'true');

    return this.http.get<Product[]>('/api/products', { params });
  }

  getProduct(idOrSlug: string) {
    return this.http.get<Product>(`/api/products/${idOrSlug}`);
  }

  createProduct(data: Partial<Product>) {
    return this.http.post<Product>('/api/products', data);
  }

  updateProduct(id: string, data: Partial<Product>) {
    return this.http.patch<Product>(`/api/products/${id}`, data);
  }

  deleteProduct(id: string) {
    return this.http.delete(`/api/products/${id}`);
  }

  // Orders
  createOrder(payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    notes?: string;
    paymentMethod?: string;
    promoCode?: string;
    items: {
      productId: string;
      quantity: number;
      selectedSize: string;
      selectedColor?: string;
      customNotes?: string;
    }[];
  }) {
    return this.http.post<Order>('/api/orders', payload);
  }

  getMyOrders() {
    return this.http.get<Order[]>('/api/orders/my');
  }

  getAllOrders() {
    return this.http.get<Order[]>('/api/orders');
  }

  updateOrderStatus(id: string, status: OrderStatus) {
    return this.http.patch<Order>(`/api/orders/${id}/status`, { status });
  }

  // Tailoring Appointments
  createAppointment(payload: Partial<TailoringAppointment>) {
    return this.http.post<TailoringAppointment>(
      '/api/tailoring/appointments',
      payload,
    );
  }

  getMyAppointments() {
    return this.http.get<TailoringAppointment[]>(
      '/api/tailoring/appointments/my',
    );
  }

  getAllAppointments() {
    return this.http.get<TailoringAppointment[]>('/api/tailoring/appointments');
  }

  updateAppointmentStatus(id: string, status: AppointmentStatus) {
    return this.http.patch<TailoringAppointment>(
      `/api/tailoring/appointments/${id}/status`,
      { status },
    );
  }

  // User Profile & Measurements
  updateProfile(data: Partial<User>) {
    return this.http.patch<User>('/api/users/profile', data);
  }

  getMeasurements() {
    return this.http.get<MeasurementProfile | null>('/api/users/measurements');
  }

  saveMeasurements(data: MeasurementProfile) {
    return this.http.put<MeasurementProfile>('/api/users/measurements', data);
  }

  // Contact & Newsletter
  sendContactInquiry(payload: {
    fullName: string;
    email: string;
    phone: string;
    subject?: string;
    message: string;
  }) {
    return this.http.post<ContactInquiry>('/api/contact', payload);
  }

  subscribeNewsletter(email: string) {
    return this.http.post<{ message: string }>('/api/contact/newsletter', {
      email,
    });
  }

  getAllInquiries() {
    return this.http.get<ContactInquiry[]>('/api/contact/inquiries');
  }

  updateInquiryStatus(id: string, status: InquiryStatus) {
    return this.http.patch<ContactInquiry>(
      `/api/contact/inquiries/${id}/status`,
      { status },
    );
  }

  // Admin Dashboard
  getAdminStats() {
    return this.http.get<AdminStats>('/api/admin/stats');
  }
}
