import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { startWith, map } from 'rxjs/operators';
import { MenuService } from '../../../services/menu';
import { CartService } from '../../../services/cart';
import { MenuCategoryService } from '../../../services/menu-category';
import { MenuItem } from '../../../models/menu-item';
import { MenuCategory } from '../../../models/menu-category';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();
  categories$: Observable<MenuCategory[]> = new Observable<MenuCategory[]>();
  allItems: MenuItem[] = [];
  allCategories: MenuCategory[] = [];
  filteredItems: MenuItem[] = [];
  selectedCategory: string = 'all'; // Now holds category ID or 'all'
  searchTerm: string = '';
  showAvailableOnly: boolean = false;
  showVegetarianOnly: boolean = false;

  constructor(
    private menuService: MenuService,
    private cartService: CartService,
    private categoryService: MenuCategoryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.menuItems$ = this.menuService.getMenuItems().pipe(startWith([]));
    this.categories$ = this.categoryService.getCategories().pipe(startWith([]));

    // Use combineLatest to reactively update when either items or categories change
    combineLatest([this.menuItems$, this.categories$]).subscribe(([items, categories]) => {
      this.allItems = items;
      this.allCategories = categories;
      this.applyFilters();
      this.cdr.detectChanges();
    });
  }

  filterByCategory(categoryId: string) {
    this.selectedCategory = categoryId;
    this.applyFilters();
  }

  onSearch(event: any) {
    this.searchTerm = event.target.value;
    this.applyFilters();
  }

  applyFilters() {
    this.filteredItems = this.allItems.filter(item => {
      const categoryMatch = this.selectedCategory === 'all' ||
        item.categoryId === this.selectedCategory;

      const searchMatch = !this.searchTerm ||
        item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(this.searchTerm.toLowerCase());

      const availableMatch = !this.showAvailableOnly || item.isAvailable;

      const vegetarianMatch = !this.showVegetarianOnly ||
        (item.tags && item.tags.includes('Vegetariano'));

      return categoryMatch && searchMatch && availableMatch && vegetarianMatch;
    });
  }

  getTotalItems(): number {
    return this.allItems.length;
  }

  getCategoryCount(categoryId: string): number {
    return this.allItems.filter(item => item.categoryId === categoryId).length;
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
    const category = this.allCategories.find(cat => cat.id === categoryId);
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

  goToCart() {
    this.router.navigate(['/cart']);
  }

  goToReservations() {
    this.router.navigate(['/reservations']);
  }

  callNow() {
    // Replace with actual phone number
    window.location.href = 'tel:+51123456789';
  }
}
