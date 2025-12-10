import { Injectable } from '@angular/core';
import { collection, collectionData, Firestore } from '@angular/fire/firestore';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { MenuItem } from '../models/menu-item';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  constructor(private firestore: Firestore) {}

  getMenuItems(): Observable<MenuItem[]> {
    const menuItemsRef = collection(this.firestore, 'menu_items');
    return collectionData(menuItemsRef, { idField: 'id' }) as Observable<MenuItem[]>;
  }

  getMenuItemsByCategory(categoryId: string): Observable<MenuItem[]> {
    // Implementar filtro por categoría
    return this.getMenuItems();
  }
}
