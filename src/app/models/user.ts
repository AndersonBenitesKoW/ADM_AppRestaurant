export interface AppUser {
  id: string;
  restaurantId: string;
  branchId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}