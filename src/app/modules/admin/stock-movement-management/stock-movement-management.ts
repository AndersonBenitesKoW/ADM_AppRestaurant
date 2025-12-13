import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { StockMovementService } from '../../../services/stock-movement';
import { StockMovement } from '../../../models/stock-movement';

@Component({
  selector: 'app-stock-movement-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-movement-management.html',
  styleUrl: './stock-movement-management.css',
})
export class StockMovementManagement implements OnInit {
  stockMovements$: Observable<StockMovement[]> = new Observable<StockMovement[]>();
  stockMovements: StockMovement[] = [];
  filteredStockMovements: StockMovement[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingStockMovement: StockMovement | null = null;

  // Form data
  newStockMovement: Partial<StockMovement> = {
    inventoryItemId: '',
    type: '',
    quantity: 0,
    reason: '',
    userId: ''
  };

  constructor(private stockMovementService: StockMovementService) {}

  ngOnInit() {
    this.stockMovements$ = this.stockMovementService.getStockMovements();
    this.stockMovements$.subscribe(stockMovements => {
      this.stockMovements = stockMovements;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredStockMovements = this.stockMovements.filter(stockMovement => {
      const matchesSearch = stockMovement.type.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            stockMovement.reason.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            stockMovement.inventoryItemId.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewStockMovement() {
    this.showAddForm = true;
    this.editingStockMovement = null;
    this.resetForm();
  }

  editStockMovement(stockMovement: StockMovement) {
    this.showAddForm = true;
    this.editingStockMovement = stockMovement;
    this.newStockMovement = { ...stockMovement };
  }

  async saveStockMovement() {
    try {
      if (this.editingStockMovement) {
        // Update existing stock movement
        console.log('Updating stock movement:', this.newStockMovement);
        await this.stockMovementService.updateStockMovement(this.editingStockMovement.id, this.newStockMovement);
        this.cancelEdit();
      } else {
        // Add new stock movement
        const stockMovementToAdd: Omit<StockMovement, 'id' | 'createdAt'> = {
          inventoryItemId: this.newStockMovement.inventoryItemId || '',
          type: this.newStockMovement.type || '',
          quantity: this.newStockMovement.quantity || 0,
          reason: this.newStockMovement.reason || '',
          userId: this.newStockMovement.userId || ''
        };
        console.log('Adding stock movement:', stockMovementToAdd);
        await this.stockMovementService.createStockMovement(stockMovementToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving stock movement:', error);
      alert('Error al guardar el movimiento de stock. Por favor, inténtalo de nuevo.');
    }
  }

  deleteStockMovement(stockMovement: StockMovement) {
    if (confirm(`¿Estás seguro de que quieres eliminar este movimiento de stock?`)) {
      this.stockMovementService.deleteStockMovement(stockMovement.id).then(() => {
        console.log('Stock movement deleted');
      }).catch(error => {
        console.error('Error deleting stock movement:', error);
        alert('Error al eliminar el movimiento de stock. Por favor, inténtalo de nuevo.');
      });
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingStockMovement = null;
    this.resetForm();
  }

  private resetForm() {
    this.newStockMovement = {
      inventoryItemId: '',
      type: '',
      quantity: 0,
      reason: '',
      userId: ''
    };
  }
}