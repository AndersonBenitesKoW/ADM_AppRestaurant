export interface Order {
  id: string;
  restaurantId: string;
  branchId: string;
  tableId: string | null;
  customerId: string | null;
  type: string;
  status: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  modifiers: any[];
  notes: string;
}