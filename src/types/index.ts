export type UserRole = "SUPER_ADMIN" | "STORE_ADMIN" | "CUSTOMER";

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string;
  storeId?: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  logoUrl: string;
  contactNumber: string;
  deliveryZones: string[];
  isActive: boolean;
  commissionRate: number;
}

export type PlanType = "SINGLE" | "WEEKLY_6" | "MONTHLY_26";

export interface Plan {
  id: string;
  storeId: string;
  name: string;
  type: PlanType;
  basePrice: number;
  description: string;
  allowCustomDates: boolean;
}

export interface AddOn {
  id: string;
  storeId: string;
  name: string;
  price: number;
  description: string;
  isActive: boolean;
}

export type SubscriptionStatus = "ACTIVE" | "PAUSED" | "EXPIRED";
export type PaymentMode = "ONLINE" | "OFFLINE";
export type PaymentStatus = "PENDING" | "PAID";

export interface Subscription {
  id: string;
  customerId: string;
  storeId: string;
  planId: string;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  totalAmount: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  globalComment?: string;
}

export interface SubscriptionDateAddOn {
  addOnId: string;
  quantity: number;
}

export interface SubscriptionDate {
  id: string;
  subscriptionId: string;
  date: string;
  isSelected: boolean;
  delivered: boolean;
  dayComment?: string;
  addons: SubscriptionDateAddOn[];
}

export interface Invoice {
  id: string;
  subscriptionId: string;
  customerId: string;
  storeId: string;
  amount: number;
  generatedAt: string;
  isFinal: boolean;
}

export type NotificationType = "SUBSCRIPTION_ENDING" | "BILL_GENERATED";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AppConfig {
  defaultCommissionRate: number;
  notificationDaysBeforeExpiry: number;
  globalTaxPercentage: number;
}
