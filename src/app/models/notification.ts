export interface Notification {
  id: string;
  userId: string | null;
  branchId: string | null;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}