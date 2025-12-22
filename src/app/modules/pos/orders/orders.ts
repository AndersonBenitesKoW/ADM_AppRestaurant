import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { OrdersService } from '../../../services/orders';
import { TableService } from '../../../services/table';
import { Order, OrderItem } from '../../../models/order';
import { Auth } from '../../../services/auth';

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
  showCreateOrderForm: boolean = false;
  viewOrderId: string | null = null;
  newOrder: Partial<Order> = {
    type: 'dine_in',
    tableId: null,
    status: 'pending'
  };
  orderItems: { name: string; qty: number; price: number; notes: string }[] = [];
  statusOptions = [
    { value: 'all', label: 'Todas' },
    { value: 'pending', label: 'Pendientes' },
    { value: 'confirmed', label: 'Confirmadas' },
    { value: 'preparing', label: 'Preparando' },
    { value: 'ready', label: 'Listas' },
    { value: 'delivered', label: 'Entregadas' },
    { value: 'cancelled', label: 'Canceladas' }
  ];

  constructor(private ordersService: OrdersService, private tableService: TableService, private auth: Auth, private route: ActivatedRoute, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.orders$ = this.ordersService.getOrders();
    this.orders$.subscribe(orders => {
      this.orders = orders;
      this.applyFilter();
    });

    // Check query params for create mode
    this.route.queryParams.subscribe(params => {
      if (params['create'] === 'true') {
        this.showCreateOrderForm = true;
      }
      if (params['tableId']) {
        this.newOrder.tableId = params['tableId'];
      }
      if (params['orderId']) {
        this.viewOrderId = params['orderId'];
        this.applyFilter();
      }
    });
  }

  applyFilter() {
    console.log('applyFilter called with selectedStatus:', this.selectedStatus, 'selectedType:', this.selectedType);
    const userRole = this.auth.getUserRole();
    console.log('User role:', userRole);
    let filtered = this.orders.filter(order => {
      // Filter by user role
      let roleMatch = true;
      if (userRole === 'cook') {
        // Cocinero solo ve órdenes en preparación o listas
        roleMatch = ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status);
      } else if (userRole === 'waiter') {
        // Mozo ve todas las órdenes
        roleMatch = true;
      } else {
        // Admin ve todas
        roleMatch = true;
      }

      const statusMatch = this.selectedStatus === 'all' || order.status === this.selectedStatus;
      const typeMatch = this.selectedType === 'all' || order.type === this.selectedType;
      return roleMatch && statusMatch && typeMatch;
    });

    // If viewing specific order, filter to only that one
    if (this.viewOrderId) {
      filtered = filtered.filter(order => order.id === this.viewOrderId);
    }

    this.filteredOrders = filtered;
    console.log('Filtered orders:', this.filteredOrders.length);
    this.cdr.detectChanges();
  }

  updateOrderStatus(orderId: string, newStatus: Order['status']) {
    console.log('updateOrderStatus called with orderId:', orderId, 'newStatus:', newStatus);
    this.ordersService.updateOrderStatus(orderId, newStatus).then(() => {
      console.log('Order status updated successfully');
      // Status updated, the observable will emit the new data
    }).catch(error => {
      console.error('Error updating order status:', error);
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

  addItem() {
    this.orderItems.push({ name: '', qty: 1, price: 0, notes: '' });
  }

  removeItem(index: number) {
    this.orderItems.splice(index, 1);
  }

  calculateTotal(): number {
    return this.orderItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  async createOrder() {
    if (this.orderItems.length === 0) {
      alert('Agregue al menos un item al pedido');
      return;
    }

    const items: OrderItem[] = this.orderItems.map(item => ({
      itemId: item.name.toLowerCase().replace(/\s+/g, '-'),
      name: item.name,
      price: item.price,
      qty: item.qty,
      modifiers: [],
      notes: item.notes
    }));

    const subtotal = this.calculateTotal();
    const tax = subtotal * 0.18; // 18% IGV
    const total = subtotal + tax;

    const orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'> = {
      restaurantId: '001',
      branchId: '001',
      tableId: this.newOrder.tableId || null,
      customerId: null,
      type: this.newOrder.type as string,
      status: 'pending',
      items: items,
      subtotal: subtotal,
      tax: tax,
      total: total,
      paymentMethod: 'cash',
      paymentStatus: 'pending'
    };

    try {
      const orderId = await this.ordersService.createOrder(orderData);
      if (orderData.tableId) {
        await this.tableService.updateTable(orderData.tableId, {
          status: 'occupied',
          currentOrderId: orderId,
          occupiedTime: new Date()
        });
      }
      this.showCreateOrderForm = false;
      this.cdr.detectChanges();
      this.newOrder = { type: 'dine_in', tableId: null, status: 'pending' };
      this.orderItems = [];
      alert('Pedido creado exitosamente');
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Error al crear el pedido. Por favor, inténtelo de nuevo.');
    }
  }
}