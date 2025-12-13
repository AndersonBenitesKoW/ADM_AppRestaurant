import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppUser } from '../models/user';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<AppUser[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor() {
    // Load users from Firestore on init
    this.loadUsersFromFirestore();
  }

  private async loadUsersFromFirestore() {
    try {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const users: AppUser[] = [];
      usersSnapshot.forEach(doc => {
        const data = doc.data();
        users.push({
          id: doc.id,
          restaurantId: data['restaurantId'] || '',
          branchId: data['branchId'] || null,
          firstName: data['firstName'] || (data['name'] ? data['name'].split(' ')[0] : ''),
          lastName: data['lastName'] || (data['name'] ? data['name'].split(' ').slice(1).join(' ') : ''),
          email: data['email'] || '',
          password: data['password'] || '',
          role: data['role'] || '',
          createdAt: data['createdAt']?.toDate() || new Date()
        } as AppUser);
      });
      console.log('Loaded users from Firestore:', users);
      this.usersSubject.next(users);
    } catch (error) {
      console.error('Error loading users from Firestore:', error);
    }
  }

  getUsers(): Observable<AppUser[]> {
    return this.users$;
  }

  async createUser(user: Omit<AppUser, 'id' | 'createdAt'>): Promise<void> {
    try {
      console.log('UserService.createUser called with:', user);
      const usersCollection = collection(db, 'users');
      const dataToSave = {
        ...user,
        createdAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(usersCollection, dataToSave);
      console.log('User created with ID:', docRef.id);
      // Reload users to include the new one
      await this.loadUsersFromFirestore();
      console.log('Users reloaded from Firestore');
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  getUserById(id: string): Observable<AppUser | undefined> {
    return new Observable(observer => {
      const users = this.usersSubject.value;
      const user = users.find(u => u.id === id);
      observer.next(user);
      observer.complete();
    });
  }

  async updateUser(id: string, updates: Partial<AppUser>): Promise<void> {
    try {
      const userDoc = doc(db, 'users', id);
      await updateDoc(userDoc, updates);
      // Update local state
      const currentUsers = this.usersSubject.value;
      const updatedUsers = currentUsers.map(user =>
        user.id === id ? { ...user, ...updates } : user
      );
      this.usersSubject.next(updatedUsers);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      const userDoc = doc(db, 'users', id);
      await deleteDoc(userDoc);
      // Update local state
      const currentUsers = this.usersSubject.value;
      const filteredUsers = currentUsers.filter(user => user.id !== id);
      this.usersSubject.next(filteredUsers);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
}