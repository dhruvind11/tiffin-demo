import {
  User,
  Store,
  Plan,
  AddOn,
  Subscription,
  SubscriptionDate,
  Invoice,
  Notification,
  AppConfig,
} from "../types";

const STORAGE_KEYS = {
  USERS: "tiffin_users",
  STORES: "tiffin_stores",
  PLANS: "tiffin_plans",
  ADDONS: "tiffin_addons",
  SUBSCRIPTIONS: "tiffin_subscriptions",
  SUBSCRIPTION_DATES: "tiffin_subscription_dates",
  INVOICES: "tiffin_invoices",
  NOTIFICATIONS: "tiffin_notifications",
  CONFIG: "tiffin_config",
  CURRENT_USER: "tiffin_current_user",
  INITIALIZED: "tiffin_initialized",
};

class StorageService {
  getItem<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }

  setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  getUsers(): User[] {
    return this.getItem<User[]>(STORAGE_KEYS.USERS) || [];
  }

  setUsers(users: User[]): void {
    this.setItem(STORAGE_KEYS.USERS, users);
  }

  getStores(): Store[] {
    return this.getItem<Store[]>(STORAGE_KEYS.STORES) || [];
  }

  setStores(stores: Store[]): void {
    this.setItem(STORAGE_KEYS.STORES, stores);
  }

  getPlans(): Plan[] {
    return this.getItem<Plan[]>(STORAGE_KEYS.PLANS) || [];
  }

  setPlans(plans: Plan[]): void {
    this.setItem(STORAGE_KEYS.PLANS, plans);
  }

  getAddOns(): AddOn[] {
    return this.getItem<AddOn[]>(STORAGE_KEYS.ADDONS) || [];
  }

  setAddOns(addOns: AddOn[]): void {
    this.setItem(STORAGE_KEYS.ADDONS, addOns);
  }

  getSubscriptions(): Subscription[] {
    return this.getItem<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS) || [];
  }

  setSubscriptions(subscriptions: Subscription[]): void {
    this.setItem(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
  }

  getSubscriptionDates(): SubscriptionDate[] {
    return this.getItem<SubscriptionDate[]>(STORAGE_KEYS.SUBSCRIPTION_DATES) || [];
  }

  setSubscriptionDates(dates: SubscriptionDate[]): void {
    this.setItem(STORAGE_KEYS.SUBSCRIPTION_DATES, dates);
  }

  getInvoices(): Invoice[] {
    return this.getItem<Invoice[]>(STORAGE_KEYS.INVOICES) || [];
  }

  setInvoices(invoices: Invoice[]): void {
    this.setItem(STORAGE_KEYS.INVOICES, invoices);
  }

  getNotifications(): Notification[] {
    return this.getItem<Notification[]>(STORAGE_KEYS.NOTIFICATIONS) || [];
  }

  setNotifications(notifications: Notification[]): void {
    this.setItem(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }

  getConfig(): AppConfig {
    return (
      this.getItem<AppConfig>(STORAGE_KEYS.CONFIG) || {
        defaultCommissionRate: 10,
        notificationDaysBeforeExpiry: 2,
        globalTaxPercentage: 0,
      }
    );
  }

  setConfig(config: AppConfig): void {
    this.setItem(STORAGE_KEYS.CONFIG, config);
  }

  getCurrentUser(): User | null {
    return this.getItem<User>(STORAGE_KEYS.CURRENT_USER);
  }

  setCurrentUser(user: User | null): void {
    if (user) {
      this.setItem(STORAGE_KEYS.CURRENT_USER, user);
    } else {
      this.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  isInitialized(): boolean {
    return this.getItem<boolean>(STORAGE_KEYS.INITIALIZED) || false;
  }

  initDemoData(): void {
    if (this.isInitialized()) {
      return;
    }

    const demoUsers: User[] = [
      {
        id: "u1",
        role: "SUPER_ADMIN",
        name: "Super Admin",
        email: "admin@tiffin.com",
        phone: "9876543210",
        password: "admin123",
      },
      {
        id: "u2",
        role: "STORE_ADMIN",
        name: "Maharaj Catering",
        email: "maharaj@store.com",
        phone: "9876543211",
        password: "store123",
        storeId: "s1",
      },
      {
        id: "u3",
        role: "STORE_ADMIN",
        name: "Healthy Bites Owner",
        email: "healthy@store.com",
        phone: "9876543212",
        password: "store123",
        storeId: "s2",
      },
      {
        id: "u4",
        role: "CUSTOMER",
        name: "Rahul Sharma",
        email: "rahul@customer.com",
        phone: "9876543213",
        password: "customer123",
      },
      {
        id: "u5",
        role: "CUSTOMER",
        name: "Priya Patel",
        email: "priya@customer.com",
        phone: "9876543214",
        password: "customer123",
      },
    ];

    const demoStores: Store[] = [
      {
        id: "s1",
        name: "Maharaj Catering",
        address: "123 Main Street, Mumbai",
        logoUrl: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=100",
        contactNumber: "9876543211",
        deliveryZones: ["Andheri", "Bandra", "Juhu"],
        isActive: true,
        commissionRate: 10,
      },
      {
        id: "s2",
        name: "Healthy Bites",
        address: "456 Park Road, Pune",
        logoUrl: "https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=100",
        contactNumber: "9876543212",
        deliveryZones: ["Koregaon Park", "Viman Nagar", "Hadapsar"],
        isActive: true,
        commissionRate: 12,
      },
    ];

    const demoPlans: Plan[] = [
      {
        id: "p1",
        storeId: "s1",
        name: "Single Day Meal",
        type: "SINGLE",
        basePrice: 120,
        description: "Fresh home-cooked meal for one day",
        allowCustomDates: true,
      },
      {
        id: "p2",
        storeId: "s1",
        name: "Weekly Plan (6 Days)",
        type: "WEEKLY_6",
        basePrice: 650,
        description: "Monday to Saturday meals",
        allowCustomDates: true,
      },
      {
        id: "p3",
        storeId: "s1",
        name: "Monthly Plan (26 Days)",
        type: "MONTHLY_26",
        basePrice: 2400,
        description: "Full month subscription",
        allowCustomDates: true,
      },
      {
        id: "p4",
        storeId: "s2",
        name: "Single Healthy Meal",
        type: "SINGLE",
        basePrice: 150,
        description: "Nutritious meal with salad",
        allowCustomDates: true,
      },
      {
        id: "p5",
        storeId: "s2",
        name: "Health Weekly (6 Days)",
        type: "WEEKLY_6",
        basePrice: 800,
        description: "Week of healthy eating",
        allowCustomDates: true,
      },
      {
        id: "p6",
        storeId: "s2",
        name: "Health Monthly (26 Days)",
        type: "MONTHLY_26",
        basePrice: 3000,
        description: "Complete month of wellness",
        allowCustomDates: true,
      },
    ];

    const demoAddOns: AddOn[] = [
      {
        id: "a1",
        storeId: "s1",
        name: "Extra Roti",
        price: 10,
        description: "2 additional rotis",
        isActive: true,
      },
      {
        id: "a2",
        storeId: "s1",
        name: "Salad",
        price: 20,
        description: "Fresh mixed salad",
        isActive: true,
      },
      {
        id: "a3",
        storeId: "s1",
        name: "Buttermilk",
        price: 15,
        description: "Chilled chaas",
        isActive: true,
      },
      {
        id: "a4",
        storeId: "s1",
        name: "Sweet",
        price: 25,
        description: "Dessert of the day",
        isActive: true,
      },
      {
        id: "a5",
        storeId: "s2",
        name: "Protein Bowl",
        price: 40,
        description: "Extra protein portion",
        isActive: true,
      },
      {
        id: "a6",
        storeId: "s2",
        name: "Green Salad",
        price: 30,
        description: "Organic greens",
        isActive: true,
      },
      {
        id: "a7",
        storeId: "s2",
        name: "Fresh Juice",
        price: 35,
        description: "Seasonal fruit juice",
        isActive: true,
      },
    ];

    this.setUsers(demoUsers);
    this.setStores(demoStores);
    this.setPlans(demoPlans);
    this.setAddOns(demoAddOns);
    this.setSubscriptions([]);
    this.setSubscriptionDates([]);
    this.setInvoices([]);
    this.setNotifications([]);
    this.setConfig({
      defaultCommissionRate: 10,
      notificationDaysBeforeExpiry: 2,
      globalTaxPercentage: 0,
    });

    this.setItem(STORAGE_KEYS.INITIALIZED, true);
  }

  resetData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      this.removeItem(key);
    });
    this.initDemoData();
  }
}

export const storageService = new StorageService();
