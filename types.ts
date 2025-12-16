
export enum Role {
  ADMIN = 'ADMIN', // المسؤول
  SHOWROOM = 'SHOWROOM', // مدير المعرض
  FACTORY = 'FACTORY', // مدير المصنع
  CUSTOMER = 'CUSTOMER', // العميل
  SUPER_ADMIN = 'SUPER_ADMIN', // المسؤل التقني (للإعدادات)
}

export type JobRole = 'SHOWROOM_MGR' | 'FACTORY_MGR' | 'TAILOR';

export interface Tenant {
  ID: string;
  CompanyName: string;
  ContactPhone?: string;
  ContactEmail?: string;
  PlanType: 'BASIC' | 'STANDARD' | 'PREMIUM';
  SubscriptionStatus: 'ACTIVE' | 'SUSPENDED' | 'EXPIRED';
  SubscriptionEndDate?: string;
  CreatedAt: string;
  AdminUsername?: string; // Joined from Users table
}

export interface Employee {
  id: string;
  name: string;
  role: JobRole;
  phone: string;
  joinDate: string;
  email?: string;
  managedShowroomId?: string; // ID of the showroom they manage (if role is SHOWROOM_MGR)
  factoryId?: string; // ID of the factory they belong to (if role is TAILOR or FACTORY_MGR)
}

export enum OrderStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  CUTTING = 'CUTTING',
  SEWING = 'SEWING',
  READY_FACTORY = 'READY_FACTORY',
  SENT_TO_SHOWROOM = 'SENT_TO_SHOWROOM',
  READY_SHOWROOM = 'READY_SHOWROOM',
  DELIVERED = 'DELIVERED',
  ALTERATION = 'ALTERATION',
}

export interface MeasurementConfig {
  [key: string]: boolean;
}

export interface SystemSettings {
  measurementUnit: 'inch' | 'cm' | 'both'; 
  fabricCalculationType: 'fixed' | 'dynamic';
  defaultFabricUsage: number; 
  vatRate: number; // 0.15
  measurementConfig: MeasurementConfig; // Enabled/Disabled measurements
}

export interface Measurements {
  // 1. General
  length: number;    // طول الثوب
  
  // 2. Upper Body
  shoulder: number;  // عرض الكتفين
  chest: number;     // محيط الصدر
  belly?: number;    // محيط البطن (New)
  hips?: number;     // محيط الورك (New)
  chestWidth?: number; // عرض الصدر (New)
  
  // 3. Sleeves
  kom: number;       // طول الكم
  mafsal: number;    // محيط العضد (Bicep)
  wrist?: number;    // محيط المعصم (New)
  
  // 4. Neck
  neck: number;      // محيط الرقبة
  placketLength?: number; // طول فتحة الصدر (New)
  collarWidth?: number;   // عرض الياقة (New)
  
  // 5. Lower Body
  khatwa: number;    // عرض أسفل الثوب (Tail/Sweep)
  sideLength?: number; // طول الجنب (New)
  
  // 6. Advanced/Luxury
  shoulderSlope?: number; // ميل الكتف (New)
  armholeDepth?: number;  // ارتفاع الإبط (New)

  // Legacy/Specifics
  waist: number;     // Kept for backward compatibility (mapped to Belly/Waist usually)
  hand: number;      // Legacy Hand
  kabk: number;      // Legacy Kabk
}

export interface Factory {
  id: string;
  name: string;
  username?: string;
  password?: string;
}

export interface Showroom {
  id: string;
  name: string;
  vatNumber: string;
  address: string;
  googleMapUrl?: string; // Explicit Google Maps Link
  isActive: boolean;
  linkedFactoryId?: string; // If null, uses General Factory
  username?: string; // Login Credential
  password?: string; // Login Credential
  hasFactoryAccess?: boolean; // New Flag: Allow this showroom manager to manage factory
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string; // Added Email
  measurements: Measurements;
  lastOrderDate?: string;
  preferredTailorId?: string; 
  totalSpent?: number; 
  ordersCount?: number; 
  showroomId?: string; // The showroom they belong to mostly
}

export interface Tailor {
  id: string;
  name: string;
  joinDate: string;
  factoryId?: string; // Added to link Tailor instance to a factory
}

export interface FabricVariant {
  color: string;
  quantity: number; 
}

export interface FabricItem {
  id: string;
  name: string;
  variants: FabricVariant[]; 
  pricePerMeter: number; 
}

export type StyleCategory = 'collar' | 'sleeve' | 'pocket' | 'placket';

export interface StyleOption {
  id: string;
  name: string;
  category: StyleCategory;
  iconId?: string; 
  imageUrl?: string; 
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  showroomId: string; // Which showroom created this order
  date: string;
  deliveryDate: string;
  status: OrderStatus;
  measurements: Measurements;
  fabric: string;
  fabricColor: string;
  fabricUsed: number;
  collarType: string;
  cuffType: string;
  pocketType: string;
  placketType: string;
  notes?: string;
  price: number;
  // Printing Restrictions
  printCount: number; 
  invoicePrintCount?: number; 
  factoryPrintCount: number; 
  reprintRequested?: boolean;
  reprintReason?: string;
  // Assignment
  assignedTailorId?: string; 
  preferredTailorId?: string; 
}

export interface SupportMessage {
  id: number;
  tenantId: string;
  senderRole: 'ADMIN' | 'SUPER_ADMIN';
  message: string;
  timestamp: string;
  isRead: boolean;
  companyName?: string; // For Super Admin View
}

// --- PLAN LIMITS DEFINITION ---
export const PLAN_LIMITS = {
  BASIC: {
    showrooms: 1,
    factories: 0, // Uses General Factory only
    tailors: 10,
    managers: 1 // Total managers allowed
  },
  STANDARD: {
    showrooms: 2,
    factories: 2,
    tailors: 30,
    managers: 4
  },
  PREMIUM: {
    showrooms: 999,
    factories: 999,
    tailors: 999,
    managers: 999
  }
};
