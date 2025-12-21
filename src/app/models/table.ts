export interface Table {
  id: string;
  branchId: string;
  name: string;
  number: number;
  status: string;
  currentOrderId: string | null;
  capacity: number;
  occupiedTime?: Date | null;
  reservationTime?: string | null;
  createdAt: Date;
  updatedAt: Date;
}