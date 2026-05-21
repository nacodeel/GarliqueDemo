export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  weight: string;
  image: string;
  category: 'bulbs' | 'cloves' | 'paste';
  tags: string[];
  batchId?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type RoleType = 'CUSTOMER' | 'ADMIN' | 'MANAGER';

export type OrderStatus = 'PENDING' | 'AWAITING_PAYMENT' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'; // Assuming based on typical payment statuses

export type DeliveryType = 'OZON' | 'WILDBERRIES' | 'YANDEX';

export interface Address {
  id: string;
  type: DeliveryType;
  address: string;
  phone: string;
  recipientName: string;
}

export interface User {
  id: string;
  email: string;
  name: string; // First name
  lastName?: string;
  role: RoleType;
  points: number;
  avatar?: string;
  addresses?: Address[];
  notes?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  createdAt: string;
  address: string;
  deliveryType?: DeliveryType;
  recipientName?: string;
  recipientPhone?: string;
  comment?: string;
  deliveryCost?: number;
}

export interface Batch {
  id: string;
  code: string;
  rawWeightKg: number;
  finishedWeightKg?: number;
  startDate: string;
  readyDate?: string;
  costRawMaterial: number;
  costEnergy: number;
  costOther: number;
  totalCost: number;
  status: 'PLANNED' | 'FERMENTING' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  createdAt: string;
}
