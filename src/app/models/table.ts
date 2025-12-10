export interface Table {
  id: string;
  number: number;
  branchId: string;
  status: 'free' | 'occupied' | 'waiting' | 'reserved';
  waiterId?: string;
  currentOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}