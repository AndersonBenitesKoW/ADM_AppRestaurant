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
    if (this.selectedStatus === 'all') {
      this.filteredOrders = this.orders;
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === this.selectedStatus);
    }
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
    return colors[status] || '#6c757d';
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
    return labels[status] || status;
  }

  getTypeLabel(type: Order['type']): string {
    const labels = {
      dine_in: 'Comer aquí',
      takeout: 'Para llevar',
      delivery: 'Domicilio'
    };
    return labels[type] || type;
  }
}