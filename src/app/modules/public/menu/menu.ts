import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu.js';
import { CartService } from '../../../services/cart.js';
import { MenuItem } from '../../../models/menu-item.js';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();
  filteredItems: MenuItem[] = [];
  selectedCategory: string = 'all';
  searchTerm: string = '';
  showAvailableOnly: boolean = false;
  showVegetarianOnly: boolean = false;

  constructor(private menuService: MenuService, private cartService: CartService) {}

  ngOnInit() {
    this.menuItems$ = this.menuService.getMenuItems();
    this.menuItems$.subscribe(items => {
      this.applyFilters();
    });
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  onSearch(event: any) {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  applyFilters() {
    this.menuItems$.subscribe(items => {
      this.filteredItems = items.filter(item => {
        const categoryMatch = this.selectedCategory === 'all' || item.categoryId === this.selectedCategory;
        const searchMatch = !this.searchTerm ||
          item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(this.searchTerm.toLowerCase());
        return categoryMatch && searchMatch;
      });
    });
  }

  getTotalItems(): number {
    return this.filteredItems.length;
  }

  getCategoryCount(category: string): number {
    return this.filteredItems.filter(item => item.categoryId === category).length;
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

  viewItemDetails(item: MenuItem) {
    // TODO: Implement modal for item details
    console.log('Viewing details for:', item.name);
  }

  getCategoryName(categoryId: string): string {
    const categories = {
      'entradas': 'Entradas',
      'principales': 'Platos Principales',
      'postres': 'Postres',
      'bebidas': 'Bebidas'
    };
    return categories[categoryId as keyof typeof categories] || categoryId;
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
}
