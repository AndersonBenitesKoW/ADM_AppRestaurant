export interface Address {
  addressLine: string;
  label: string;
  lat: number;
  lng: number;
  reference: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
  favoriteItems: string[];
  totalOrders: number;
  lastOrderAt: Date | null;
  createdAt: Date;
}