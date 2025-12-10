export interface Promotion {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  discountPercentage: number;
  type: 'percentage' | 'fixed' | 'buy_one_get_one';
  validDays: string[]; // e.g., ['monday', 'tuesday']
  validHours: { start: string; end: string };
  appliesTo: { type: 'all' | 'categories' | 'items'; ids: string[] };
  image?: string;
  active: boolean;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}