export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface MeasurementProfile {
  id?: string;
  neck?: number | null;
  chest?: number | null;
  waist?: number | null;
  hips?: number | null;
  shoulder?: number | null;
  sleeveLength?: number | null;
  jacketLength?: number | null;
  trouserLength?: number | null;
  height?: number | null;
  weight?: number | null;
  fitPreference?: string;
  notes?: string | null;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  role: UserRole;
  measurements?: MeasurementProfile | null;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl: string;
  sortOrder: number;
  _count?: { products: number };
}

export interface ProductColorVariant {
  name: string;
  hex: string;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice?: number | null;
  currency: string;
  imageUrl: string;
  gallery: string[];
  fabric: string;
  pattern?: string | null;
  sizes: string[];
  colors: string[];
  colorVariants?: ProductColorVariant[];
  stock: number;
  isFeatured: boolean;
  isWedding: boolean;
  isActive: boolean;
  categoryId: string;
  category?: Category;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  selectedImageUrl?: string;
  customNotes?: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'TAILORING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  selectedSize: string;
  selectedColor?: string | null;
  customNotes?: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  notes?: string | null;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  total: number;
  promoCode?: string | null;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export type ServiceType =
  | 'TAILORING_ALTERATION'
  | 'MADE_TO_ORDER'
  | 'MADE_TO_MEASURE'
  | 'WEDDING_BESPOKE';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface TailoringAppointment {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  serviceType: ServiceType;
  locationType: string;
  address?: string | null;
  preferredDate: string;
  preferredTime: string;
  garmentType: string;
  fabricPreference?: string | null;
  measurementsJson?: Record<string, any> | null;
  notes?: string | null;
  status: AppointmentStatus;
  createdAt: string;
}

export type InquiryStatus = 'NEW' | 'READ' | 'RESOLVED';

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject?: string | null;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface AdminStats {
  totalRevenue: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalAppointments: number;
  pendingAppointments: number;
  newInquiries: number;
  totalCustomers: number;
  subscribersCount: number;
  recentOrders: Order[];
}
