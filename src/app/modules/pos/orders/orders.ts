import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { OrdersService } from '../../../services/orders';
import { Order } from '../../../models/order';

@Component({
  selector: 'app-orders',
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  orders$: Observable<Order[]> = new Observable<Order[]>();
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedStatus: string = 'all';
  selectedType: string = 'all';
  statusOptions = [
    { value: 'all', label: 'Todas' },
    { value: 'pending', label: 'Pendientes' },
    { value: 'confirmed', label: 'Confirmadas' },
    { value: 'preparing', label: 'Preparando' },
    { value: 'ready', label: 'Listas' },
    { value: 'delivered', label: 'Entregadas' },
    { value: 'cancelled', label: 'Canceladas' }
  ];

  constructor(private ordersService: OrdersService) {}

  ngOnInit() {
    this.orders$ = this.ordersService.getOrders();
    this.orders$.subscribe(orders => {
      this.orders = orders;
      this.applyFilter();
    });
  }

  applyFilter() {
    this.filteredOrders = this.orders.filter(order => {
      const statusMatch = this.selectedStatus === 'all' || order.status === this.selectedStatus;
      const typeMatch = this.selectedType === 'all' || order.type === this.selectedType;
      return statusMatch && typeMatch;
    });
  }

  updateOrderStatus(orderId: string, newStatus: Order['status']) {
    this.ordersService.updateOrderStatus(orderId, newStatus).then(() => {
      // Status updated, the observable will emit the new data
    });
  }

  getStatusColor(status: Order['status']): string {
    const colors = {
      pending: '#ffc107',
      confirmed: '#17a2b8',
      preparing: '#fd7e14',
      ready: '#28a745',
      delivered: '#6f42c1',
      cancelled: '#dc3545'
    };
    return colors[status as keyof typeof colors] || '#6c757d';
  }

  getStatusLabel(status: Order['status']): string {
    const labels = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      preparing: 'Preparando',
      ready: 'Lista',
      delivered: 'Entregada',
      cancelled: 'Cancelada'
    };
    return labels[status as keyof typeof labels] || status;
  }

  getTypeLabel(type: Order['type']): string {
    const labels = {
      dine_in: 'Comer aquí',
      takeout: 'Para llevar',
      delivery: 'Domicilio'
    };
    return labels[type as keyof typeof labels] || type;
  }

  getOrdersCount(status: Order['status']): number {
    return this.orders.filter(order => order.status === status).length;
  }

  isPriorityOrder(order: Order): boolean {
    // Considerar como prioridad si es delivery o tiene más de 5 items
    return order.type === 'delivery' || order.items.length > 5;
  }

  isUrgentOrder(order: Order): boolean {
    // Considerar urgente si lleva más de 15 minutos en preparación
    if (order.status === 'preparing') {
      const elapsed = Date.now() - new Date(order.updatedAt).getTime();
      return elapsed > 15 * 60 * 1000; // 15 minutes
    }
    return false;
  }

  getElapsedTime(order: Order): string {
    if (order.status !== 'preparing') return '';
    const elapsed = Date.now() - new Date(order.updatedAt).getTime();
    const minutes = Math.floor(elapsed / (1000 * 60));
    return `${minutes}m`;
  }

  getPaymentMethodLabel(method: string): string {
    const labels = {
      cash: 'Efectivo',
      card: 'Tarjeta',
      yape: 'Yape',
      plin: 'Plin',
      transfer: 'Transferencia'
    };
    return labels[method as keyof typeof labels] || method;
  }

  getPaymentStatusLabel(status: string): string {
    const labels = {
      pending: 'Pendiente',
      paid: 'Pagado',
      refunded: 'Reembolsado'
    };
    return labels[status as keyof typeof labels] || status;
  }

  canConfirmOrder(order: Order): boolean {
    return order.status === 'pending';
  }

  canStartPreparing(order: Order): boolean {
    return ['pending', 'confirmed'].includes(order.status);
  }

  canMarkReady(order: Order): boolean {
    return ['confirmed', 'preparing'].includes(order.status);
  }

  canDeliver(order: Order): boolean {
    return order.status === 'ready';
  }
}