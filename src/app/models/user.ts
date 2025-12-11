export interface User {
  id: string;
  restaurantId: string;
  branchId: string | null;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}