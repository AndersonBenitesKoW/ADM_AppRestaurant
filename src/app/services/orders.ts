import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  constructor() { }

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

  createOrder(order: Order): Promise<void> {
    return new Promise((resolve) => {
      const currentOrders = this.ordersSubject.value;
      this.ordersSubject.next([...currentOrders, order]);
      resolve();
    });
  }

  updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    return new Promise((resolve) => {
      const currentOrders = this.ordersSubject.value;
      const updatedOrders = currentOrders.map(order =>
        order.id === orderId ? { ...order, status } : order
      );
      this.ordersSubject.next(updatedOrders);
      resolve();
    });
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