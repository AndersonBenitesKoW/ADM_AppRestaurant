export interface Table {
  id: string;
  branchId: string;
  name: string;
  number: number;
  status: string;
  currentOrderId: string | null;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
}