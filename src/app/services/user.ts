import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor() {
    // Initialize with some default users
    const defaultUsers: User[] = [
      {
        id: '1',
        restaurantId: '1',
        branchId: null,
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        createdAt: new Date()
      },
      {
        id: '2',
        restaurantId: '1',
        branchId: '1',
        name: 'Staff User',
        email: 'staff@example.com',
        role: 'staff',
        createdAt: new Date()
      }
    ];
    this.usersSubject.next(defaultUsers);
  }

  getUsers(): Observable<User[]> {
    return this.users$;
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<void> {
    return new Promise((resolve) => {
      const currentUsers = this.usersSubject.value;
      const newUser: User = {
        ...user,
        id: Date.now().toString(),
        createdAt: new Date()
      };
      this.usersSubject.next([...currentUsers, newUser]);
      resolve();
    });
  }

  getUserById(id: string): Observable<User | undefined> {
    return new Observable(observer => {
      const users = this.usersSubject.value;
      const user = users.find(u => u.id === id);
      observer.next(user);
      observer.complete();
    });
  }

  updateUser(id: string, updates: Partial<User>): Promise<void> {
    return new Promise((resolve) => {
      const currentUsers = this.usersSubject.value;
      const updatedUsers = currentUsers.map(user =>
        user.id === id ? { ...user, ...updates } : user
      );
      this.usersSubject.next(updatedUsers);
      resolve();
    });
  }

  deleteUser(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentUsers = this.usersSubject.value;
      const filteredUsers = currentUsers.filter(user => user.id !== id);
      this.usersSubject.next(filteredUsers);
      resolve();
    });
  }
}