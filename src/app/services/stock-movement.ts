import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StockMovement } from '../models/stock-movement';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class StockMovementService {
  private stockMovementsSubject = new BehaviorSubject<StockMovement[]>([]);
  public stockMovements$ = this.stockMovementsSubject.asObservable();

  constructor() {
    // Load stock movements from Firestore on init
    this.loadStockMovementsFromFirestore();
  }

  private async loadStockMovementsFromFirestore() {
    try {
      const stockMovementsCollection = collection(db, 'stockMovements');
      const stockMovementsSnapshot = await getDocs(stockMovementsCollection);
      const stockMovements: StockMovement[] = [];
      stockMovementsSnapshot.forEach(doc => {
        const data = doc.data();
        stockMovements.push({
          id: doc.id,
          inventoryItemId: data['inventoryItemId'] || '',
          type: data['type'] || '',
          quantity: data['quantity'] || 0,
          reason: data['reason'] || '',
          createdAt: data['createdAt']?.toDate() || new Date(),
          userId: data['userId'] || ''
        } as StockMovement);
      });
      console.log('Loaded stock movements from Firestore:', stockMovements);
      this.stockMovementsSubject.next(stockMovements);
    } catch (error) {
      console.error('Error loading stock movements from Firestore:', error);
    }
  }

  getStockMovements(): Observable<StockMovement[]> {
    return this.stockMovements$;
  }

  async createStockMovement(stockMovement: Omit<StockMovement, 'id' | 'createdAt'>): Promise<void> {
    try {
      console.log('StockMovementService.createStockMovement called with:', stockMovement);
      const stockMovementsCollection = collection(db, 'stockMovements');
      const dataToSave = {
        ...stockMovement,
        createdAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(stockMovementsCollection, dataToSave);
      console.log('Stock movement created with ID:', docRef.id);
      // Reload stock movements to include the new one
      await this.loadStockMovementsFromFirestore();
      console.log('Stock movements reloaded from Firestore');
    } catch (error) {
      console.error('Error creating stock movement:', error);
      throw error;
    }
  }

  getStockMovementById(id: string): Observable<StockMovement | undefined> {
    return new Observable(observer => {
      const stockMovements = this.stockMovementsSubject.value;
      const stockMovement = stockMovements.find(sm => sm.id === id);
      observer.next(stockMovement);
      observer.complete();
    });
  }

  async updateStockMovement(id: string, updates: Partial<StockMovement>): Promise<void> {
    try {
      const stockMovementDoc = doc(db, 'stockMovements', id);
      await updateDoc(stockMovementDoc, updates);
      // Update local state
      const currentStockMovements = this.stockMovementsSubject.value;
      const updatedStockMovements = currentStockMovements.map(stockMovement =>
        stockMovement.id === id ? { ...stockMovement, ...updates } : stockMovement
      );
      this.stockMovementsSubject.next(updatedStockMovements);
    } catch (error) {
      console.error('Error updating stock movement:', error);
      throw error;
    }
  }

  async deleteStockMovement(id: string): Promise<void> {
    try {
      const stockMovementDoc = doc(db, 'stockMovements', id);
      await deleteDoc(stockMovementDoc);
      // Update local state
      const currentStockMovements = this.stockMovementsSubject.value;
      const filteredStockMovements = currentStockMovements.filter(stockMovement => stockMovement.id !== id);
      this.stockMovementsSubject.next(filteredStockMovements);
    } catch (error) {
      console.error('Error deleting stock movement:', error);
      throw error;
    }
  }
}