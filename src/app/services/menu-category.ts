import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MenuCategory } from '../models/menu-category';

@Injectable({
  providedIn: 'root'
})
export class MenuCategoryService {
  private categoriesSubject = new BehaviorSubject<MenuCategory[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor() { }

  getCategories(): Observable<MenuCategory[]> {
    return this.categories$;
  }

  getCategoryById(id: string): Observable<MenuCategory | undefined> {
    return new Observable(observer => {
      const categories = this.categoriesSubject.value;
      const category = categories.find(c => c.id === id);
      observer.next(category);
      observer.complete();
    });
  }

  createCategory(category: MenuCategory): Promise<void> {
    return new Promise((resolve) => {
      const currentCategories = this.categoriesSubject.value;
      this.categoriesSubject.next([...currentCategories, category]);
      resolve();
    });
  }

  updateCategory(id: string, updates: Partial<MenuCategory>): Promise<void> {
    return new Promise((resolve) => {
      const currentCategories = this.categoriesSubject.value;
      const updatedCategories = currentCategories.map(category =>
        category.id === id ? { ...category, ...updates } : category
      );
      this.categoriesSubject.next(updatedCategories);
      resolve();
    });
  }

  deleteCategory(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentCategories = this.categoriesSubject.value;
      const filteredCategories = currentCategories.filter(category => category.id !== id);
      this.categoriesSubject.next(filteredCategories);
      resolve();
    });
  }
}