import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu';
import { MenuItem } from '../../../models/menu-item';

@Component({
  selector: 'app-menu-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu-management.html',
  styleUrl: './menu-management.css',
})
export class MenuManagement implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();
  menuItems: MenuItem[] = [];
  filteredItems: MenuItem[] = [];
  selectedCategory: string = 'all';
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingItem: MenuItem | null = null;

  // Form data
  newItem: Partial<MenuItem> = {
    name: '',
    description: '',
    price: 0,
    image: '',
    categoryId: '',
    isAvailable: true,
    tags: []
  };

  categories = [
    { id: 'entradas', name: 'Entradas' },
    { id: 'principales', name: 'Platos Principales' },
    { id: 'postres', name: 'Postres' },
    { id: 'bebidas', name: 'Bebidas' }
  ];

  constructor(private menuService: MenuService) {}

  ngOnInit() {
    this.menuItems$ = this.menuService.getMenuItems();
    this.menuItems$.subscribe(items => {
      this.menuItems = items;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredItems = this.menuItems.filter(item => {
      const matchesCategory = this.selectedCategory === 'all' || item.categoryId === this.selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           item.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  filterByCategory(categoryId: string) {
    this.selectedCategory = categoryId;
    this.applyFilters();
  }

  addNewItem() {
    this.showAddForm = true;
    this.editingItem = null;
    this.resetForm();
  }

  editItem(item: MenuItem) {
    this.showAddForm = true;
    this.editingItem = item;
    this.newItem = { ...item };
  }

  saveItem() {
    if (this.editingItem) {
      // Update existing item
      console.log('Updating item:', this.newItem);
      // TODO: Call service update method
    } else {
      // Add new item
      const itemToAdd: MenuItem = {
        ...this.newItem,
        id: Date.now().toString(), // Temporary ID generation
        createdAt: new Date(),
        updatedAt: new Date()
      } as MenuItem;
      console.log('Adding item:', itemToAdd);
      // TODO: Call service add method
    }
    this.cancelEdit();
  }

  deleteItem(item: MenuItem) {
    if (confirm(`¿Estás seguro de que quieres eliminar "${item.name}"?`)) {
      console.log('Deleting item:', item);
      // TODO: Call service delete method
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingItem = null;
    this.resetForm();
  }

  private resetForm() {
    this.newItem = {
      name: '',
      description: '',
      price: 0,
      image: '',
      categoryId: '',
      isAvailable: true,
      tags: []
    };
  }

  toggleAvailability(item: MenuItem) {
    item.isAvailable = !item.isAvailable;
    console.log('Toggling availability:', item);
    // TODO: Call service update method
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  }
}