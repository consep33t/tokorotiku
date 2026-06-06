export interface Outlet {
  id: string;
  name: string;
  address: string;
  adminEmail: string;
  latitude: number;
  longitude: number;
}

export type BreadCategory = 'Manis' | 'Gurih' | 'Gandum';

export interface Bread {
  id: string;
  outletId: string;
  name: string;
  category: BreadCategory;
  price: number;
  stock: number;
  image: string;
  description: string;
  recommended: boolean;
  isActive?: boolean;
}

export interface Booking {
  id: string;
  outletId: string;
  userId: string;
  userName: string;
  userEmail: string;
  breadId: string;
  breadName: string;
  quantity: number;
  totalPrice: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string; // ISO string
}

export interface CustomUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAdmin: boolean;
  adminOutletId?: string | null;
}
