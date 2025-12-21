import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order } from '../models/order';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  constructor() {
    // Load orders from Firestore on init
    this.loadOrdersFromFirestore();
  }

  private async loadOrdersFromFirestore() {
    try {
      const ordersCollection = collection(db, 'orders');
      const ordersSnapshot = await getDocs(ordersCollection);
      const orders: Order[] = [];
      ordersSnapshot.forEach(doc => {
        const data = doc.data();
        orders.push({
          id: doc.id,
          restaurantId: data['restaurantId'] || '',
          branchId: data['branchId'] || '',
          tableId: data['tableId'] || null,
          customerId: data['customerId'] || null,
          type: data['type'] || '',
          status: data['status'] || '',
          items: data['items'] || [],
          subtotal: data['subtotal'] || 0,
          tax: data['tax'] || 0,
          total: data['total'] || 0,
          paymentMethod: data['paymentMethod'] || '',
          paymentStatus: data['paymentStatus'] || '',
          notes: data['notes'] || '',
          createdAt: data['createdAt']?.toDate ? data['createdAt'].toDate() : new Date(data['createdAt']),
          updatedAt: data['updatedAt']?.toDate ? data['updatedAt'].toDate() : new Date(data['updatedAt'])
        } as Order);
      });
      console.log('Loaded orders from Firestore:', orders);
      this.ordersSubject.next(orders);
    } catch (error) {
      console.error('Error loading orders from Firestore:', error);
    }
  }

  getOrders(): Observable<Order[]> {
    return this.orders$;
  }

  getOrderById(id: string): Observable<Order | undefined> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const order = orders.find(o => o.id === id);
      observer.next(order);
      observer.complete();
    });
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      console.log('OrdersService.createOrder called with:', order);
      const ordersCollection = collection(db, 'orders');
      const dataToSave = {
        ...order,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(ordersCollection, dataToSave);
      console.log('Order created with ID:', docRef.id);
      // Reload orders to include the new one
      await this.loadOrdersFromFirestore();
      console.log('Orders reloaded from Firestore after create');
      return docRef.id;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    try {
      const orderDoc = doc(db, 'orders', orderId);
      const updateData = {
        status,
        updatedAt: new Date()
      };
      await updateDoc(orderDoc, updateData);
      // Update local state
      const currentOrders = this.ordersSubject.value;
      const updatedOrders = currentOrders.map(order =>
        order.id === orderId ? { ...order, status, updatedAt: new Date() } : order
      );
      this.ordersSubject.next(updatedOrders);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  getOrdersByStatus(status: Order['status']): Observable<Order[]> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value.filter(order => order.status === status);
      observer.next(orders);
      observer.complete();
    });
  }

  getOrdersByTable(tableId: string): Observable<Order[]> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value.filter(order => order.tableId === tableId);
      observer.next(orders);
      observer.complete();
    });
  }
}