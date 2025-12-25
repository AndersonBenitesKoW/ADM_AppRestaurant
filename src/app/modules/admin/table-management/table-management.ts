import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { TableService } from '../../../services/table';
import { BranchService } from '../../../services/branch';
import { Table } from '../../../models/table';
import { Branch } from '../../../models/branch';

@Component({
  selector: 'app-table-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './table-management.html',
  styleUrl: './table-management.css',
})
export class TableManagement {

  // Search
  searchTerm = '';
  private searchSubject = new BehaviorSubject<string>('');

  // UI state
  showAddForm = false;
  editingTable: Table | null = null;

  // Tables stream (FILTRADO Y REACTIVO)
  filteredTables$: Observable<Table[]>;
  branches$: Observable<Branch[]> = new Observable<Branch[]>();
  branches: Branch[] = [];

  // Form data
  newTable: Partial<Table> = {
    branchId: '',
    name: '',
    number: 0,
    status: 'free',
    capacity: 4,
    currentOrderId: null
  };

  constructor(private tableService: TableService, private branchService: BranchService) {
    this.branches$ = this.branchService.getBranches();
    this.branches$.subscribe(branches => this.branches = branches);

    this.filteredTables$ = combineLatest([
      this.tableService.getTables(),
      this.searchSubject.asObservable()
    ]).pipe(
      map(([tables, term]) => {
        const search = term.toLowerCase();

        return tables.filter(t =>
          t.name.toLowerCase().includes(search) ||
          t.number.toString().includes(search)
        );
      })
    );
  }

  // Search trigger
  onSearch() {
    this.searchSubject.next(this.searchTerm);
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
    if (!this.newTable.branchId || !this.newTable.name || !this.newTable.number) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    try {
      if (this.editingTable) {
        await this.tableService.updateTable(this.editingTable.id, this.newTable);
      } else {
        await this.tableService.createTable({
          branchId: this.newTable.branchId,
          name: this.newTable.name,
          number: this.newTable.number,
          status: this.newTable.status || 'free',
          capacity: this.newTable.capacity || 4,
          currentOrderId: this.newTable.currentOrderId || null
        });
      }
      this.cancelEdit();
    } catch (error) {
      console.error(error);
      alert('Error al guardar la mesa');
    }
  }

  async deleteTable(table: Table) {
    if (confirm(`¿Eliminar la mesa "${table.name}"?`)) {
      await this.tableService.deleteTable(table.id);
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingTable = null;
    this.resetForm();
  }

  private resetForm() {
    this.newTable = {
      branchId: '',
      name: '',
      number: 0,
      status: 'free',
      capacity: 4,
      currentOrderId: null
    };
  }

  getBranchName(branchId: string): string {
    const branch = this.branches.find(b => b.id === branchId);
    return branch ? branch.name : branchId;
  }
}
