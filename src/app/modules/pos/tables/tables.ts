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
  selectedTable = signal<Table | null>(null);

  constructor(private tableService: TableService, private ordersService: OrdersService, private router: Router) {}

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
    this.tableService.getTables().subscribe(tables => {
      this._tables.set(tables);
    });
    this.ordersService.getOrders().subscribe(orders => {
      this._orders.set(orders);
    });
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
    console.log('onNewOrder called with table:', table);
    let url = '/pos/orders?create=true';
    if (table) {
      url += `&tableId=${table.id}`;
    }
    console.log('Navigating to:', url);
    this.router.navigateByUrl(url);
  }

  viewOrder(param: OrderModel | Table) {
    console.log('viewOrder called with param:', param);
    let order: OrderModel | undefined;
    if ('name' in param && 'number' in param) { // es Table
      const table = param as Table;
      console.log('Param is table:', table.name);
      order = this.getCurrentOrderForTable(table);
      console.log('Order found for table:', order);
    } else { // es Order
      order = param as OrderModel;
      console.log('Param is order:', order.id);
    }
    if (order) {
      console.log('Navigating to orders with orderId:', order.id);
      this.router.navigateByUrl(`/pos/orders?orderId=${order.id}`);
    } else {
      console.log('No order found');
    }
  }

  async completeOrder(order: OrderModel) {
    try {
      console.log('Completing order:', order.id);
      await this.ordersService.updateOrderStatus(order.id, 'completed');
      if (order.tableId) {
        console.log('Freeing table:', order.tableId);
        await this.tableService.updateTable(order.tableId, { status: 'available', currentOrderId: null, occupiedTime: null });
      }
      console.log('Order completed and table freed');
    } catch (error) {
      console.error('Error completing order:', error);
    }
  }

  showActions(table: Table) {
    this.selectedTable.set(table);
  }

  closeTableModal() {
    this.selectedTable.set(null);
  }

  async updateTableStatus(status: string) {
    const table = this.selectedTable();
    if (table) {
      try {
        await this.tableService.updateTable(table.id, { status: status as any });
        this.closeTableModal();
      } catch (error) {
        console.error('Error updating table status:', error);
      }
    }
  }

  async freeTable() {
    const table = this.selectedTable();
    if (table) {
      try {
        await this.tableService.updateTable(table.id, { status: 'available', currentOrderId: null, occupiedTime: null });
        this.closeTableModal();
      } catch (error) {
        console.error('Error freeing table:', error);
      }
    }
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