export interface Branch {
  id: string;
  restaurantId: string;
  name: string;
  address: string;
  phone: string;
  openingHours: Record<string, string>; // e.g., { 'monday': '11:00-22:00' }
  status: string;
  createdAt: Date;
  updatedAt: Date;
}