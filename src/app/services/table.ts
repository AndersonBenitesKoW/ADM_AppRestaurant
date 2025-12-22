import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Table } from '../models/table';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private tablesSubject = new BehaviorSubject<Table[]>([]);
  public tables$ = this.tablesSubject.asObservable();
  private loaded = false;

  constructor() {
    // Load will be triggered when getTables() is called
  }

  private async loadTablesFromFirestore() {
    try {
      const tablesCollection = collection(db, 'tables');
      const tablesSnapshot = await getDocs(tablesCollection);
      const tables: Table[] = [];
      tablesSnapshot.forEach(doc => {
        const data = doc.data();
        tables.push({
          id: doc.id,
          branchId: data['branchId'] || '',
          name: data['name'] || '',
          number: data['number'] || 0,
          status: data['status'] || 'free',
          currentOrderId: data['currentOrderId'] || null,
          capacity: data['capacity'] || 4,
          occupiedTime: data['occupiedTime'] ? (data['occupiedTime'] instanceof Date ? data['occupiedTime'] : (data['occupiedTime'].toDate ? data['occupiedTime'].toDate() : new Date(data['occupiedTime']))) : null,
          reservationTime: data['reservationTime'] || undefined,
          createdAt: data['createdAt']?.toDate ? data['createdAt'].toDate() : new Date(data['createdAt']),
          updatedAt: data['updatedAt']?.toDate ? data['updatedAt'].toDate() : new Date(data['updatedAt'])
        } as Table);
      });

      console.log('Loaded tables from Firestore:', tables);
      this.tablesSubject.next(tables);
    } catch (error) {
      console.error('Error loading tables from Firestore:', error);
    }
  }

 getTables(): Observable<Table[]> {
  if (!this.loaded) {
    this.loaded = true;
    this.loadTablesFromFirestore(); // 🔥 ESTA ERA LA LÍNEA QUE FALTABA
  }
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

  async createTable(table: Omit<Table, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    try {
      console.log('TableService.createTable called with:', table);
      const tablesCollection = collection(db, 'tables');
      const dataToSave = {
        ...table,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(tablesCollection, dataToSave);
      console.log('Table created with ID:', docRef.id);
      // Reload tables to include the new one
      await this.loadTablesFromFirestore();
      console.log('Tables reloaded from Firestore after create');
    } catch (error) {
      console.error('Error creating table:', error);
      throw error;
    }
  }

  async updateTable(id: string, updates: Partial<Table>): Promise<void> {
    try {
      const tableDoc = doc(db, 'tables', id);
      const dataToUpdate = {
        ...updates,
        updatedAt: new Date()
      };
      await updateDoc(tableDoc, dataToUpdate);
      // Update local state
      const currentTables = this.tablesSubject.value;
      const updatedTables = currentTables.map(table =>
        table.id === id ? { ...table, ...updates, updatedAt: new Date() } : table
      );
      this.tablesSubject.next(updatedTables);
    } catch (error) {
      console.error('Error updating table:', error);
      throw error;
    }
  }

  async deleteTable(id: string): Promise<void> {
    try {
      const tableDoc = doc(db, 'tables', id);
      await deleteDoc(tableDoc);
      // Update local state
      const currentTables = this.tablesSubject.value;
      const filteredTables = currentTables.filter(table => table.id !== id);
      this.tablesSubject.next(filteredTables);
    } catch (error) {
      console.error('Error deleting table:', error);
      throw error;
    }
  }
}
