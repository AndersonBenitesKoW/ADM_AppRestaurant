import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { TableService } from '../../../services/table';
import { Table } from '../../../models/table';

@Component({
  selector: 'app-table-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './table-management.html',
  styleUrl: './table-management.css',
})
export class TableManagement implements OnInit {
  tables$: Observable<Table[]> = new Observable<Table[]>();
  tables: Table[] = [];
  filteredTables: Table[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingTable: Table | null = null;

  // Form data
  newTable: Partial<Table> = {
    branchId: '001',
    name: '',
    number: 0,
    status: 'free',
    capacity: 4,
    currentOrderId: null
  };

  constructor(private tableService: TableService) {}

  ngOnInit() {
    this.tables$ = this.tableService.getTables();
    this.tables$.subscribe(tables => {
      this.tables = tables;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredTables = this.tables.filter(table => {
      const matchesSearch = table.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            table.number.toString().includes(this.searchTerm);
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewTable() {
    this.showAddForm = true;
    this.editingTable = null;
    this.resetForm();
  }

  editTable(table: Table) {
    this.showAddForm = true;
    this.editingTable = table;
    this.newTable = { ...table };
  }

  async saveTable() {
    try {
      if (this.editingTable) {
        // Update existing table
        console.log('Updating table:', this.newTable);
        await this.tableService.updateTable(this.editingTable.id, this.newTable);
        this.cancelEdit();
      } else {
        // Add new table
        const tableToAdd: Omit<Table, 'id' | 'createdAt' | 'updatedAt'> = {
          branchId: this.newTable.branchId || '001',
          name: this.newTable.name || '',
          number: this.newTable.number || 0,
          status: this.newTable.status || 'free',
          capacity: this.newTable.capacity || 4,
          currentOrderId: this.newTable.currentOrderId || null
        };
        console.log('Adding table:', tableToAdd);
        await this.tableService.createTable(tableToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving table:', error);
      alert('Error al guardar la mesa. Por favor, inténtalo de nuevo.');
    }
  }

  async deleteTable(table: Table) {
    if (confirm(`¿Estás seguro de que quieres eliminar la mesa "${table.name}"?`)) {
      try {
        await this.tableService.deleteTable(table.id);
        console.log('Table deleted');
      } catch (error) {
        console.error('Error deleting table:', error);
        alert('Error al eliminar la mesa. Por favor, inténtalo de nuevo.');
      }
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingTable = null;
    this.resetForm();
  }

  private resetForm() {
    this.newTable = {
      branchId: '001',
      name: '',
      number: 0,
      status: 'free',
      capacity: 4,
      currentOrderId: null
    };
  }
}