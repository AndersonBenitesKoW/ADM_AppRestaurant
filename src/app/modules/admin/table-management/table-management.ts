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
    name: '',
    number: 0,
    status: 'available',
    capacity: 4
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

  saveTable() {
    if (this.editingTable) {
      // Update existing table
      console.log('Updating table:', this.newTable);
      this.tableService.updateTable(this.editingTable.id, this.newTable).then(() => {
        this.cancelEdit();
      });
    } else {
      // Add new table
      const tableToAdd: Table = {
        ...this.newTable,
        id: Date.now().toString(),
        branchId: 'default', // TODO: Get from context
        currentOrderId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      } as Table;
      console.log('Adding table:', tableToAdd);
      this.tableService.createTable(tableToAdd).then(() => {
        this.cancelEdit();
      });
    }
  }

  deleteTable(table: Table) {
    if (confirm(`¿Estás seguro de que quieres eliminar la mesa "${table.name}"?`)) {
      this.tableService.deleteTable(table.id).then(() => {
        console.log('Table deleted');
      });
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingTable = null;
    this.resetForm();
  }

  private resetForm() {
    this.newTable = {
      name: '',
      number: 0,
      status: 'available',
      capacity: 4
    };
  }
}