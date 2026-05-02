export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  color?: string;
  imageUrl: string;
  stock?: number;
  sellerId?: string;
  createdAt: any;
}

export interface CartItem extends Product {
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  items: CartItem[];
  sellerIds: string[];
  totalAmount: number;
  paymentProofUrl?: string;
  status: OrderStatus;
  createdAt: any;
  updatedAt?: any;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  isAdmin: boolean;
  role: 'buyer' | 'seller';
  createdAt: any;
}
