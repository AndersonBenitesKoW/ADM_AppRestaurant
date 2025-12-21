import { Component, OnInit, HostListener, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { TableService } from '../../../services/table';
import { OrdersService } from '../../../services/orders';

import { Table } from '../../../models/table';
import { Order as OrderModel } from '../../../models/order';

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tables.html',
  styleUrl: './tables.css',
})
export class Tables implements OnInit {

  private _tables = signal<Table[]>([]);
  private _orders = signal<OrderModel[]>([]);
  
  searchTerm = '';
  selectedStatus = signal<string>('all');
  draggedTable: Table | null = null;

  // --- COMPUTED ---
  filteredTables = computed(() => {
    const search = this.searchTerm.toLowerCase();
    const status = this.selectedStatus();
    
    return this._tables().filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(search);
      const matchesStatus = status === 'all' || t.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  activeOrders = computed(() => {
    return this._orders().filter(o => o.status === 'pending');
  });

  stats = computed(() => {
    const all = this._tables();
    return [
      { label: 'Total Mesas', value: all.length, color: 'bg-secondary' },
      { label: 'Ocupadas', value: all.filter(t => t.status === 'occupied').length, color: 'bg-primary' },
      { label: 'Disponibles', value: all.filter(t => t.status === 'available').length, color: 'bg-success' },
      { label: 'En Espera', value: all.filter(t => t.status === 'reserved').length, color: 'bg-warning' },
    ];
  });

  filterOptions = [
    { label: '🚀 Todas', value: 'all' },
    { label: '✅ Libres', value: 'available' },
    { label: '🍔 Ocupadas', value: 'occupied' },
    { label: '📅 Reservas', value: 'reserved' },
    { label: '🛠 Mant.', value: 'maintenance' }
  ];

  ngOnInit() {
    this.loadMockData();
  }

  loadMockData() {
    // Simulando carga de datos iniciales
    this._tables.set([
      { id: 'T1', branchId: 'B1', name: 'Mesa 01', number: 1, status: 'occupied', currentOrderId: 'ORD-101', capacity: 4, occupiedTime: new Date(Date.now() - 45 * 60000), createdAt: new Date(), updatedAt: new Date() },
      { id: 'T2', branchId: 'B1', name: 'Mesa 02', number: 2, status: 'available', currentOrderId: null, capacity: 2, createdAt: new Date(), updatedAt: new Date() },
      { id: 'T3', branchId: 'B1', name: 'Mesa 03', number: 3, status: 'available', currentOrderId: null, capacity: 6, createdAt: new Date(), updatedAt: new Date() },
      { id: 'T4', branchId: 'B1', name: 'Mesa 04', number: 4, status: 'reserved', currentOrderId: null, capacity: 4, createdAt: new Date(), updatedAt: new Date() },
      { id: 'T5', branchId: 'B1', name: 'Mesa 05', number: 5, status: 'occupied', currentOrderId: 'ORD-102', capacity: 2, occupiedTime: new Date(Date.now() - 15 * 60000), createdAt: new Date(), updatedAt: new Date() },
      { id: 'T6', branchId: 'B1', name: 'Mesa 06', number: 6, status: 'maintenance', currentOrderId: null, capacity: 4, createdAt: new Date(), updatedAt: new Date() },
      { id: 'T7', branchId: 'B1', name: 'Mesa 07', number: 7, status: 'available', currentOrderId: null, capacity: 8, createdAt: new Date(), updatedAt: new Date() },
      { id: 'T8', branchId: 'B1', name: 'Mesa 08', number: 8, status: 'occupied', currentOrderId: 'ORD-103', capacity: 4, occupiedTime: new Date(Date.now() - 120 * 60000), createdAt: new Date(), updatedAt: new Date() },
    ]);

    this._orders.set([
      { id: 'ORD-101', restaurantId: 'R1', branchId: 'B1', tableId: 'T1', customerId: null, type: 'dine-in', status: 'pending', items: [{ itemId: 'I1', name: 'Ceviche', price: 45, qty: 1, modifiers: [], notes: '' }, { itemId: 'I2', name: 'Lomo Saltado', price: 50, qty: 1, modifiers: [], notes: '' }, { itemId: 'I3', name: 'Suspiro', price: 50.50, qty: 1, modifiers: [], notes: '' }], subtotal: 145.50, tax: 0, total: 145.50, paymentMethod: 'cash', paymentStatus: 'pending', createdAt: new Date(Date.now() - 45 * 60000), updatedAt: new Date() },
      { id: 'ORD-102', restaurantId: 'R1', branchId: 'B1', tableId: 'T5', customerId: null, type: 'dine-in', status: 'pending', items: [{ itemId: 'I4', name: 'Plato 1', price: 20, qty: 1, modifiers: [], notes: '' }, { itemId: 'I5', name: 'Plato 2', price: 22, qty: 1, modifiers: [], notes: '' }], subtotal: 42, tax: 0, total: 42.00, paymentMethod: 'cash', paymentStatus: 'pending', createdAt: new Date(Date.now() - 15 * 60000), updatedAt: new Date() },
      { id: 'ORD-103', restaurantId: 'R1', branchId: 'B1', tableId: 'T8', customerId: null, type: 'dine-in', status: 'pending', items: [{ itemId: 'I6', name: 'Item 1', price: 58, qty: 1, modifiers: [], notes: '' }, { itemId: 'I7', name: 'Item 2', price: 58, qty: 1, modifiers: [], notes: '' }, { itemId: 'I8', name: 'Item 3', price: 58, qty: 1, modifiers: [], notes: '' }, { itemId: 'I9', name: 'Item 4', price: 58, qty: 1, modifiers: [], notes: '' }, { itemId: 'I10', name: 'Item 5', price: 57.90, qty: 1, modifiers: [], notes: '' }], subtotal: 289.90, tax: 0, total: 289.90, paymentMethod: 'cash', paymentStatus: 'pending', createdAt: new Date(Date.now() - 120 * 60000), updatedAt: new Date() },
    ]);
  }

  // --- HELPERS ---
  getStatusIcon(status: string) {
    const map: any = {
      available: 'fas fa-check text-emerald-600',
      occupied: 'fas fa-utensils text-indigo-600',
      reserved: 'fas fa-calendar-check text-amber-600',
      maintenance: 'fas fa-tools text-rose-600'
    };
    return map[status] || 'fas fa-question';
  }

  getStatusBg(status: string) {
    const map: any = {
      available: 'bg-success bg-opacity-10',
      occupied: 'bg-primary bg-opacity-10',
      reserved: 'bg-warning bg-opacity-10',
      maintenance: 'bg-danger bg-opacity-10'
    };
    return map[status] || 'bg-light';
  }

  getStatusBadgeClass(status: string) {
    const map: any = {
      available: 'bg-success-subtle text-success border border-success-subtle',
      occupied: 'bg-primary-subtle text-primary border border-primary-subtle',
      reserved: 'bg-warning-subtle text-warning border border-warning-subtle',
      maintenance: 'bg-danger-subtle text-danger border border-danger-subtle'
    };
    return map[status] || 'bg-secondary-subtle text-secondary border border-secondary-subtle';
  }

  getStatusLabel(status: string) {
    const labels: any = { available: 'Libre', occupied: 'Ocupada', reserved: 'Reservada', maintenance: 'Limpieza' };
    return labels[status] || status;
  }

  getCurrentOrderForTable(table: Table) {
    return this.activeOrders().find(o => o.id === table.currentOrderId);
  }

  getTableNameByOrderId(orderId: string) {
    return this._tables().find(t => t.currentOrderId === orderId)?.name.split(' ')[1] || '??';
  }

  formatTimeDiff(start: Date | undefined | null) {
    if (!start) return '';
    const diff = Math.floor((Date.now() - new Date(start).getTime()) / 60000);
    return diff < 60 ? `${diff}m` : `${Math.floor(diff/60)}h ${diff%60}m`;
  }

  // --- ACTIONS ---
  onNewOrder(table?: Table) {
    console.log('Abriendo pedido para:', table?.name || 'Mesa nueva');
    // Implementar navegación real aquí
  }

  viewOrder(order: OrderModel) {
    console.log('Visualizando orden:', order.id);
  }

  completeOrder(order: OrderModel) {
    // Lógica optimista
    this._orders.update(orders => orders.map(o => o.id === order.id ? {...o, status: 'completed' as const} : o));
    this._tables.update(tables => tables.map(t => t.currentOrderId === order.id ? {...t, status: 'available' as const, currentOrderId: null, occupiedTime: null} : t));
  }

  showActions(table: Table) {
    console.log('Opciones para mesa:', table.name);
  }

  // --- DRAG & DROP ---
  onDragStart(event: DragEvent, table: Table) {
    this.draggedTable = table;
    event.dataTransfer?.setData('text', table.id);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, target: Table) {
    event.preventDefault();
    if (!this.draggedTable || this.draggedTable.id === target.id) return;
    
    // Simular transferencia de cuenta de una mesa a otra
    const originId = this.draggedTable.id;
    const targetId = target.id;

    this._tables.update(prev => {
      const list = [...prev];
      const originIdx = list.findIndex(t => t.id === originId);
      const targetIdx = list.findIndex(t => t.id === targetId);

      // Intercambiar órdenes si la mesa destino está ocupada o mover si está libre
      const tempOrder = list[originIdx].currentOrderId;
      const tempTime = list[originIdx].occupiedTime;
      const tempStatus = list[originIdx].status;

      list[originIdx] = { ...list[originIdx], currentOrderId: list[targetIdx].currentOrderId, occupiedTime: list[targetIdx].occupiedTime, status: list[targetIdx].status };
      list[targetIdx] = { ...list[targetIdx], currentOrderId: tempOrder, occupiedTime: tempTime, status: tempStatus };

      return list;
    });

    this.draggedTable = null;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 'n') {
      event.preventDefault();
      this.onNewOrder();
    }
  }
}