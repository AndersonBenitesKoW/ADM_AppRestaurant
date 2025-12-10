export interface Branch {
  id: string;
  restaurantId: string;
  name: string;
  address: string;
  phone: string;
  openingHours: { [key: string]: { open: string; close: string } }; // e.g., { 'monday': { open: '09:00', close: '22:00' } }
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}