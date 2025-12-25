import { Injectable } from '@angular/core';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase.config';

export type UserRole = 'admin' | 'cook' | 'waiter' | 'user';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentUser: { email: string; role: UserRole } | null = null;

  constructor() {
    // Load from localStorage
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      this.currentUser = JSON.parse(stored);
    }
  }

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
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
          return { success: true, role: 'admin' };
        }
        // Fallback to simulated login for cook emails
        if (email.includes('cook') || email.includes('cocinero')) {
          console.log('Using simulated cook login');
          this.currentUser = { email, role: 'cook' };
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
          return { success: true, role: 'cook' };
        }
        // Fallback to simulated login for waiter emails
        if (email.includes('waiter') || email.includes('mozo')) {
          console.log('Using simulated waiter login');
          this.currentUser = { email, role: 'waiter' };
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
          return { success: true, role: 'waiter' };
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
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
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
    localStorage.removeItem('currentUser');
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
