import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Table {
  id: number;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  currentOrder?: Order;
  reservationTime?: string;
  occupiedTime?: string;
}

interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  status: 'preparing' | 'ready' | 'completed';
  createdAt: Date;
}

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

@Component({
  selector: 'app-tables',
  imports: [CommonModule, FormsModule],
  templateUrl: './tables.html',
  styleUrl: './tables.css',
})
export class Tables implements OnInit {
  tables: Table[] = [];
  activeOrders: Order[] = [];
  searchTerm: string = '';
  selectedStatus: string = 'all';
  isLoading: boolean = false;
  selectedTable: Table | null = null;
  showNewOrderModal: boolean = false;
  showPaymentModal: boolean = false;
  showTableModal: boolean = false;
  showCancelModal: boolean = false;

  // Drag and drop
  draggedTable: Table | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadTables();
    this.loadActiveOrders();
  }

  loadTables() {
    // Mock data - in real app, this would come from a service
    this.tables = [
      {
        id: 1,
        name: 'Mesa #1',
        capacity: 4,
        status: 'occupied',
        occupiedTime: '13:45',
        currentOrder: {
          id: 'ORD001',
          items: [
            { name: 'Lomo Saltado', quantity: 2, price: 28.00 },
            { name: 'Ceviche', quantity: 1, price: 32.00 },
            { name: 'Inca Kola', quantity: 3, price: 2.50 }
          ],
          total: 95.50,
          status: 'preparing',
          createdAt: new Date()
        }
      },
      {
        id: 2,
        name: 'Mesa #2',
        capacity: 2,
        status: 'reserved',
        reservationTime: '15:00'
      },
      {
        id: 3,
        name: 'Mesa #3',
        capacity: 6,
        status: 'available'
      },
      {
        id: 4,
        name: 'Mesa #4',
        capacity: 4,
        status: 'maintenance'
      },
      {
        id: 5,
        name: 'Mesa #5',
        capacity: 8,
        status: 'occupied',
        occupiedTime: '14:05',
        currentOrder: {
          id: 'ORD002',
          items: [
            { name: 'Suspiro a la limeña', quantity: 1, price: 12.00 },
            { name: 'Alfajores', quantity: 2, price: 8.00 },
            { name: 'Café', quantity: 3, price: 4.50 }
          ],
          total: 45.50,
          status: 'completed',
          createdAt: new Date()
        }
      }
    ];
  }

  loadActiveOrders() {
    this.activeOrders = [
      {
        id: 'ORD001',
        items: [
          { name: 'Lomo Saltado', quantity: 2, price: 28.00 },
          { name: 'Ceviche', quantity: 1, price: 32.00 },
          { name: 'Inca Kola', quantity: 3, price: 2.50 }
        ],
        total: 95.50,
        status: 'preparing',
        createdAt: new Date()
      },
      {
        id: 'BAR001',
        items: [
          { name: 'Pisco Sour', quantity: 3, price: 15.00 },
          { name: 'Chilcano', quantity: 2, price: 12.00 },
          { name: 'Jugos', quantity: 1, price: 8.00 }
        ],
        total: 73.00,
        status: 'ready',
        createdAt: new Date()
      },
      {
        id: 'ORD002',
        items: [
          { name: 'Suspiro a la limeña', quantity: 1, price: 12.00 },
          { name: 'Alfajores', quantity: 2, price: 8.00 },
          { name: 'Café', quantity: 3, price: 4.50 }
        ],
        total: 45.50,
        status: 'completed',
        createdAt: new Date()
      }
    ];
  }

  get filteredTables(): Table[] {
    return this.tables.filter(table => {
      const matchesSearch = table.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = this.selectedStatus === 'all' || table.status === this.selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }

  getStatusBadgeClass(status: string): string {
    const classes = {
      'available': 'bg-success',
      'occupied': 'bg-primary',
      'reserved': 'bg-warning text-dark',
      'maintenance': 'bg-danger'
    };
    return classes[status as keyof typeof classes] || 'bg-secondary';
  }

  getStatusIconClass(status: string): string {
    const classes = {
      'available': 'fas fa-check-circle text-success',
      'occupied': 'fas fa-users text-primary',
      'reserved': 'fas fa-clock text-warning',
      'maintenance': 'fas fa-tools text-danger'
    };
    return classes[status as keyof typeof classes] || 'fas fa-question-circle';
  }

  getStatusLabel(status: string): string {
    const labels = {
      'available': 'Disponible',
      'occupied': 'Ocupada',
      'reserved': 'Reservada',
      'maintenance': 'Mantenimiento'
    };
    return labels[status as keyof typeof labels] || status;
  }

  getOrderStatusBadgeClass(status: string): string {
    const classes = {
      'preparing': 'bg-warning text-dark',
      'ready': 'bg-info',
      'completed': 'bg-success'
    };
    return classes[status as keyof typeof classes] || 'bg-secondary';
  }

  getOrderStatusLabel(status: string): string {
    const labels = {
      'preparing': 'En preparación',
      'ready': 'Listo para servir',
      'completed': 'Completado'
    };
    return labels[status as keyof typeof labels] || status;
  }

  onTableClick(table: Table) {
    this.selectedTable = table;
    this.showTableModal = true;
  }

  onNewOrder(table?: Table) {
    if (table) this.selectedTable = table;
    this.showNewOrderModal = true;
  }

  viewOrder(order: Order) {
    // Navigate to order details or show modal
    this.router.navigate(['/pos/orders'], {
      queryParams: { orderId: order.id }
    });
  }

  createOrder() {
    // TODO: Implement create order logic
    alert('Funcionalidad de crear pedido próximamente disponible');
    this.closeModal();
  }

  onPayment(order: Order) {
    // Navigate to payment component
    this.router.navigate(['/pos/payment'], {
      queryParams: { orderId: order.id }
    });
  }

  onCancel(order: Order) {
    this.showCancelModal = true;
  }

  closeModal() {
    this.showNewOrderModal = false;
    this.showPaymentModal = false;
    this.showTableModal = false;
    this.showCancelModal = false;
    this.selectedTable = null;
  }

  // Drag and drop
  onDragStart(event: DragEvent, table: Table) {
    this.draggedTable = table;
    event.dataTransfer!.effectAllowed = 'move';
    event.dataTransfer!.setData('text/plain', table.id.toString());
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }

  onDrop(event: DragEvent, targetTable: Table) {
    event.preventDefault();
    if (this.draggedTable && this.draggedTable.id !== targetTable.id) {
      // Swap positions or merge orders
      this.swapTables(this.draggedTable, targetTable);
    }
    this.draggedTable = null;
  }

  swapTables(table1: Table, table2: Table) {
    // Simple swap for demo
    const temp = table1.currentOrder;
    table1.currentOrder = table2.currentOrder;
    table2.currentOrder = temp;
  }

  // Keyboard shortcuts
  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case 'n':
          event.preventDefault();
          this.onNewOrder();
          break;
        case 'r':
          event.preventDefault();
          this.refreshData();
          break;
      }
    }
  }

  refreshData() {
    this.isLoading = true;
    setTimeout(() => {
      this.loadTables();
      this.loadActiveOrders();
      this.isLoading = false;
    }, 1000);
  }

  formatCurrency(amount: number): string {
    return `S/ ${amount.toFixed(2)}`;
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }

  trackByTableId(index: number, table: Table): number {
    return table.id;
  }

  getTableTooltip(table: Table): string {
    let tooltip = `${table.name} - ${table.capacity} personas\nEstado: ${this.getStatusLabel(table.status)}`;
    if (table.currentOrder) {
      tooltip += `\nPedido: ${this.formatCurrency(table.currentOrder.total)}`;
    }
    if (table.occupiedTime) {
      tooltip += `\nOcupada desde: ${table.occupiedTime}`;
    }
    if (table.reservationTime) {
      tooltip += `\nReservada para: ${table.reservationTime}`;
    }
    return tooltip;
  }

  trackByOrderId(index: number, order: Order): string {
    return order.id;
  }

  getTableForOrder(order: Order): Table | undefined {
    return this.tables.find(table => table.currentOrder?.id === order.id);
  }

  getOrderItemsSummary(order: Order): string {
    return order.items.map(item => `${item.quantity} ${item.name}`).join(', ');
  }

  completeOrder(order: Order) {
    order.status = 'completed';
    // Update table status if applicable
    const table = this.getTableForOrder(order);
    if (table) {
      table.status = 'available';
      table.currentOrder = undefined;
      table.occupiedTime = undefined;
    }
  }

  editOrder(order: Order) {
    // TODO: Implement edit order functionality
    alert('Funcionalidad de edición próximamente disponible');
  }

  printOrder(order: Order) {
    // TODO: Implement print functionality
    alert('Funcionalidad de impresión próximamente disponible');
  }
}
