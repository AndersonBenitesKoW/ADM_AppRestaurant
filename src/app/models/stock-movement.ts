export interface StockMovement {
  id: string;
  inventoryItemId: string;
  type: string;
  quantity: number;
  reason: string;
  createdAt: Date;
  userId: string;
}