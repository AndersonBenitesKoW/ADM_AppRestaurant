import { Injectable } from '@angular/core';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase.config';

export type UserRole = 'customer' | 'staff' | 'admin' | 'cocinero' | 'cliente';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentUser: { email: string; role: UserRole } | null = null;

  async login(email: string, password: string): Promise<{ success: boolean; role?: UserRole; message?: string }> {
    console.log('Auth.login called with email:', email);
    try {
      const usersCollection = collection(db, 'users');
      const q = query(usersCollection, where('email', '==', email));
      const querySnapshot = await getDocs(q);

      console.log('Query snapshot size:', querySnapshot.size);

      if (querySnapshot.empty) {
        console.log('No user found with email:', email);
        // Fallback to simulated login for admin emails
        if (email.includes('admin')) {
          console.log('Using simulated admin login');
          this.currentUser = { email, role: 'admin' };
          return { success: true, role: 'admin' };
        }
        return { success: false, message: 'Usuario no encontrado' };
      }

      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();
      console.log('User data:', userData);

      if (userData['password'] !== password) {
        console.log('Password mismatch');
        return { success: false, message: 'Contraseña incorrecta' };
      }

      const role = userData['role'] as UserRole;
      console.log('Login successful with role:', role);
      this.currentUser = { email, role };
      return { success: true, role };
    } catch (error) {
      console.error('Error during login:', error);
      return { success: false, message: 'Error de conexión' };
    }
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
