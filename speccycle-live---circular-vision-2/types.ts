
export enum ItemCondition {
  NEW = 'New',
  EXCELLENT = 'Excellent',
  GOOD = 'Good',
  FAIR = 'Fair',
  POOR = 'Poor'
}

export enum RefurbishmentStatus {
  PENDING_COLLECTION = 'Pending Collection',
  COLLECTED = 'Collected',
  REFURBISHING = 'In Refurbishment',
  READY_FOR_SALE = 'Ready for Resale',
  SOLD = 'Sold'
}

export interface Prescription {
  odSph: string;
  odCyl: string;
  odAxis: string;
  osSph: string;
  osCyl: string;
  osAxis: string;
  pd: string;
  file?: string;
}

export interface ShippingDetails {
  fullName: string;
  address: string;
  city: string;
  zipCode: string;
  phone: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  joinDate: string;
  role: 'user' | 'admin';
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered';
  shippingDetails: ShippingDetails;
  prescriptions: Record<string, Prescription>;
}

export interface SpecItem {
  id: string;
  sellerId?: string;
  brand: string;
  model: string;
  type: 'Spectacles' | 'Sunglasses' | 'Goggles';
  condition: ItemCondition;
  description: string;
  sellerPrice: number;
  resalePrice?: number;
  imageUrl: string;
  status: RefurbishmentStatus;
  originalPrice?: number;
  purchaseYear?: number;
  material?: string;
  hasPrescription?: boolean;
  aiAnalysis?: {
    frameIntegrity: number;
    lensClarity: number;
    recommendedRefurb: string[];
  };
}

export interface CartItem extends SpecItem {
  quantity: number;
}
