export type LabelType = 'BEST_SELLER' | 'SPICY' | 'PROMO' | 'NEW' | 'VEGETARIAN';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';
export type OrderType = 'DELIVERY' | 'PICKUP' | 'DINE_IN';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type GalleryCategory = 'FOOD' | 'INTERIOR' | 'EVENT';

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { menus: number };
}

export interface MenuLabel {
  id: string;
  menuId: string;
  label: LabelType;
}

export interface Menu {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  image?: string;
  categoryId: string;
  category: MenuCategory;
  labels: MenuLabel[];
  isActive: boolean;
  isFeatured: boolean;
  stock?: number;
  sortOrder: number;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  menuId: string;
  menu: Pick<Menu, 'id' | 'name' | 'image' | 'price'>;
  quantity: number;
  price: number;
  subtotal: number;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress?: string;
  orderType: OrderType;
  status: OrderStatus;
  paymentMethod?: string;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
}

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string;
  time: string;
  guests: number;
  status: ReservationStatus;
  tableNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  title?: string;
  imageUrl: string;
  category: GalleryCategory;
  sortOrder: number;
  isActive: boolean;
}

export interface Promo {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  discount?: number;
  code?: string;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface DashboardStats {
  ordersToday: number;
  ordersMonth: number;
  revenueToday: number;
  revenueMonth: number;
  pendingOrders: number;
  pendingReservations: number;
  totalMenus: number;
}
