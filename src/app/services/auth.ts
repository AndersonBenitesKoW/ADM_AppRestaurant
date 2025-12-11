import { Injectable } from '@angular/core';

export type UserRole = 'customer' | 'staff' | 'admin' | 'cocinero';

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
        } else if (email.includes('cook') || email.includes('cocinero')) {
          role = 'cocinero';
        } else if (email.includes('pos') || email.includes('staff') || email.includes('waiter')) {
          role = 'staff';
        }

        this.currentUser = { email, role };
        resolve({ success: true, role });
      }, 1000);
    });
  }

  register(name: string, email: string, password: string): Promise<{ success: boolean; message?: string }> {
    return new Promise((resolve) => {
      // Simulate registration
      setTimeout(() => {
        // Check if email already exists (simple simulation)
        if (email === 'admin@example.com' || email === 'staff@example.com') {
          resolve({ success: false, message: 'El email ya está registrado' });
          return;
        }

        // Simulate successful registration
        resolve({ success: true });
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
