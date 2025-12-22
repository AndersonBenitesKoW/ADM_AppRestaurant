import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { InventoryItem } from '../models/inventory-item';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class InventoryItemService {
  private inventoryItemsSubject = new BehaviorSubject<InventoryItem[]>([]);
  public inventoryItems$ = this.inventoryItemsSubject.asObservable();

  constructor() {
    // Load inventory items from Firestore on init
    this.loadInventoryItemsFromFirestore();
  }

  private async loadInventoryItemsFromFirestore() {
    try {
      const inventoryItemsCollection = collection(db, 'inventoryItems');
      const inventoryItemsSnapshot = await getDocs(inventoryItemsCollection);
      const inventoryItems: InventoryItem[] = [];
      inventoryItemsSnapshot.forEach(doc => {
        const data = doc.data();
        inventoryItems.push({
          id: doc.id,
          restaurantId: data['restaurantId'] || '',
          branchId: data['branchId'] || '',
          name: data['name'] || '',
          unit: data['unit'] || '',
          stock: data['stock'] || 0,
          minStock: data['minStock'] || 0,
          cost: data['cost'] || 0,
          updatedAt: data['updatedAt']?.toDate() || new Date()
        } as InventoryItem);
      });
      console.log('Loaded inventory items from Firestore:', inventoryItems);
      this.inventoryItemsSubject.next(inventoryItems);
    } catch (error) {
      console.error('Error loading inventory items from Firestore:', error);
    }
  }

  getInventoryItems(): Observable<InventoryItem[]> {
    return this.inventoryItems$;
  }

  async createInventoryItem(inventoryItem: Omit<InventoryItem, 'id' | 'updatedAt'>): Promise<void> {
    try {
      const inventoryItemsCollection = collection(db, 'inventoryItems');
      const dataToSave = {
        ...inventoryItem,
        updatedAt: new Date()
      };
      const docRef = await addDoc(inventoryItemsCollection, dataToSave);
      console.log('Inventory item created with ID:', docRef.id);
      // Reload inventory items to include the new one
      await this.loadInventoryItemsFromFirestore();
    } catch (error) {
      console.error('Error creating inventory item:', error);
      throw error;
    }
  }

  getInventoryItemById(id: string): Observable<InventoryItem | undefined> {
    return new Observable(observer => {
      const inventoryItems = this.inventoryItemsSubject.value;
      const inventoryItem = inventoryItems.find(item => item.id === id);
      observer.next(inventoryItem);
      observer.complete();
    });
  }

  async updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<void> {
    try {
      const inventoryItemDoc = doc(db, 'inventoryItems', id);
      await updateDoc(inventoryItemDoc, { ...updates, updatedAt: new Date() });
      // Update local state
      const currentInventoryItems = this.inventoryItemsSubject.value;
      const updatedInventoryItems = currentInventoryItems.map(inventoryItem =>
        inventoryItem.id === id ? { ...inventoryItem, ...updates } : inventoryItem
      );
      this.inventoryItemsSubject.next(updatedInventoryItems);
    } catch (error) {
      console.error('Error updating inventory item:', error);
      throw error;
    }
  }

  async deleteInventoryItem(id: string): Promise<void> {
    try {
      const inventoryItemDoc = doc(db, 'inventoryItems', id);
      await deleteDoc(inventoryItemDoc);
      // Update local state
      const currentInventoryItems = this.inventoryItemsSubject.value;
      const filteredInventoryItems = currentInventoryItems.filter(inventoryItem => inventoryItem.id !== id);
      this.inventoryItemsSubject.next(filteredInventoryItems);
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      throw error;
    }
  }
}