import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu.js';
import { CartService } from '../../../services/cart.js';
import { MenuItem } from '../../../models/menu-item.js';

@Component({
  selector: 'app-dishes',
  imports: [CommonModule, FormsModule],
  templateUrl: './dishes.html',
  styleUrl: './dishes.css',
})
export class Dishes implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();
  menuItems: MenuItem[] = [];
  filteredItems: MenuItem[] = [];

  categories = [
    { id: 'all', name: 'Todos', icon: '🍽️' },
    { id: 'entradas', name: 'Entradas', icon: '🥗' },
    { id: 'principales', name: 'Platos Principales', icon: '🍖' },
    { id: 'postres', name: 'Postres', icon: '🍰' },
    { id: 'bebidas', name: 'Bebidas', icon: '🥤' }
  ];

  selectedCategory = 'all';
  searchTerm = '';
  showAvailableOnly: boolean = false;
  showVegetarianOnly: boolean = false;

  constructor(private menuService: MenuService, private cartService: CartService) {}

  ngOnInit() {
    this.menuItems$ = this.menuService.getMenuItems();
    this.menuItems$.subscribe(items => {
      this.menuItems = items;
      this.applyFilters();
    });
  }

  onSearch(event: any) {
    this.searchTerm = event.target.value.toLowerCase();
    this.applyFilters();
  }

  filterByCategory(categoryId: string) {
    this.selectedCategory = categoryId;
    this.applyFilters();
  }

  applyFilters() {
    this.filteredItems = this.menuItems.filter(item => {
      const categoryMatch = this.selectedCategory === 'all' || item.categoryId === this.selectedCategory;
      const searchMatch = !this.searchTerm ||
        item.name.toLowerCase().includes(this.searchTerm) ||
        item.description.toLowerCase().includes(this.searchTerm);
      const availableMatch = !this.showAvailableOnly || item.isAvailable;
      const vegetarianMatch = !this.showVegetarianOnly || item.tags.includes('vegetarian');

      return categoryMatch && searchMatch && availableMatch && vegetarianMatch;
    });
  }

  getTotalItems(): number {
    return this.filteredItems.length;
  }

  getCategoryCount(category: string): number {
    return this.filteredItems.filter(item => item.categoryId === category).length;
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  }

  clearSearch() {
    this.searchTerm = '';
    this.applyFilters();
  }

  clearAllFilters() {
    this.selectedCategory = 'all';
    this.searchTerm = '';
    this.showAvailableOnly = false;
    this.showVegetarianOnly = false;
    this.applyFilters();
  }

  toggleFavorite(item: MenuItem) {
    // TODO: Implement favorite functionality
    console.log('Toggling favorite for:', item.name);
  }

  addToCart(item: MenuItem) {
    this.cartService.addToCart(item);
  }

  getCartItemCount(): number {
    return this.cartService.getCartItemCount();
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }
}