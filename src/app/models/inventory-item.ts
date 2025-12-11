export interface InventoryItem {
  id: string;
  restaurantId: string;
  branchId: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  cost: number;
  updatedAt: Date;
}