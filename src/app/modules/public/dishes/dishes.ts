import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu.js';
import { CartService } from '../../../services/cart.js';
import { MenuItem } from '../../../models/menu-item.js';

@Component({
  selector: 'app-dishes',
  imports: [CommonModule],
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

  private applyFilters() {
    this.filteredItems = this.menuItems.filter(item =>
      item.name.toLowerCase().includes(this.searchTerm) &&
      (this.selectedCategory === 'all' || item.categoryId === this.selectedCategory)
    );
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