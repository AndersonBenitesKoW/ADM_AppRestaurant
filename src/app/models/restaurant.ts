export interface Restaurant {
  id: string;
  address: string;
  createdAt: Date;
  logoUrl: string;
  name: string;
  phone: string;
  restaurantId: string;
  taxPercentage: number;
  businessHours: { [key: string]: { open: string; close: string } };
  timeZone?: string;
  updatedAt: Date;
}