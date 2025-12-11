import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Customer } from '../models/customer';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  public customers$ = this.customersSubject.asObservable();

  constructor() { }

  getCustomers(): Observable<Customer[]> {
    return this.customers$;
  }

  registerCustomer(name: string, email: string, phone?: string): Promise<{ success: boolean; message?: string }> {
    return new Promise((resolve) => {
      const currentCustomers = this.customersSubject.value;
      const existingCustomer = currentCustomers.find(c => c.email === email);

      if (existingCustomer) {
        resolve({ success: false, message: 'El email ya está registrado' });
        return;
      }

      const newCustomer: Customer = {
        id: Date.now().toString(),
        name,
        email,
        phone: phone || '',
        addresses: [],
        favoriteItems: [],
        totalOrders: 0,
        lastOrderAt: null,
        createdAt: new Date()
      };

      this.customersSubject.next([...currentCustomers, newCustomer]);
      resolve({ success: true });
    });
  }

  getCustomerById(id: string): Observable<Customer | undefined> {
    return new Observable(observer => {
      const customers = this.customersSubject.value;
      const customer = customers.find(c => c.id === id);
      observer.next(customer);
      observer.complete();
    });
  }

  updateCustomer(id: string, updates: Partial<Customer>): Promise<void> {
    return new Promise((resolve) => {
      const currentCustomers = this.customersSubject.value;
      const updatedCustomers = currentCustomers.map(customer =>
        customer.id === id ? { ...customer, ...updates } : customer
      );
      this.customersSubject.next(updatedCustomers);
      resolve();
    });
  }

  deleteCustomer(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentCustomers = this.customersSubject.value;
      const filteredCustomers = currentCustomers.filter(customer => customer.id !== id);
      this.customersSubject.next(filteredCustomers);
      resolve();
    });
  }
}