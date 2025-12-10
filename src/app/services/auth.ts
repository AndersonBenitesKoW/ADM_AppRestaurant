import { Injectable } from '@angular/core';

export type UserRole = 'customer' | 'staff' | 'admin';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentUser: { email: string; role: UserRole } | null = null;

  login(email: string, password: string): Promise<{ success: boolean; role?: UserRole }> {
    return new Promise((resolve) => {
      // Simulate authentication
      setTimeout(() => {
        // Simple role determination based on email
        let role: UserRole = 'customer';

        if (email.includes('admin')) {
          role = 'admin';
        } else if (email.includes('pos') || email.includes('staff') || email.includes('waiter')) {
          role = 'staff';
        }

        this.currentUser = { email, role };
        resolve({ success: true, role });
      }, 1000);
    });
  }

  logout(): void {
    this.currentUser = null;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  getUserRole(): UserRole | null {
    return this.currentUser?.role || null;
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }
}
