import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Table } from '../models/table';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private tablesSubject = new BehaviorSubject<Table[]>([]);
  public tables$ = this.tablesSubject.asObservable();

  constructor() { }

  getTables(): Observable<Table[]> {
    return this.tables$;
  }

  getTableById(id: string): Observable<Table | undefined> {
    return new Observable(observer => {
      const tables = this.tablesSubject.value;
      const table = tables.find(t => t.id === id);
      observer.next(table);
      observer.complete();
    });
  }

  createTable(table: Table): Promise<void> {
    return new Promise((resolve) => {
      const currentTables = this.tablesSubject.value;
      this.tablesSubject.next([...currentTables, table]);
      resolve();
    });
  }

  updateTable(id: string, updates: Partial<Table>): Promise<void> {
    return new Promise((resolve) => {
      const currentTables = this.tablesSubject.value;
      const updatedTables = currentTables.map(table =>
        table.id === id ? { ...table, ...updates } : table
      );
      this.tablesSubject.next(updatedTables);
      resolve();
    });
  }

  deleteTable(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentTables = this.tablesSubject.value;
      const filteredTables = currentTables.filter(table => table.id !== id);
      this.tablesSubject.next(filteredTables);
      resolve();
    });
  }
}
