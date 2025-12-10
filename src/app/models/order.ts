export interface Order {
  id: string;
  customerId?: string;
  tableId?: string;
  branchId: string;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  type: 'dine_in' | 'takeout' | 'delivery';
  total: number;
  paymentMethod?: string;
  notes?: string;
  scheduledTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  variants?: string[];
  modifiers?: string[];
  notes?: string;
}