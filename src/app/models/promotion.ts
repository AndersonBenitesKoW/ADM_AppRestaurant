export interface Promotion {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  discountPercentage: number;
  type: string;
  validDays: string[];
  validHours: { start: string; end: string };
  appliesTo: { type: string; ids: string[] };
  image: string;
  active: boolean;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}