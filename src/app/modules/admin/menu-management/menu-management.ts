import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu';
import { MenuCategoryService } from '../../../services/menu-category';
import { MenuItem } from '../../../models/menu-item';
import { MenuCategory } from '../../../models/menu-category';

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
  successMessage: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  categories: MenuCategory[] = [];

  // Form data
  newItem: Partial<MenuItem> = {
    name: '',
    description: '',
    price: 0,
    image: '',
    categoryId: '',
    isAvailable: true,
    tags: [],
    variants: [],
    modifiers: []
  };

  // Helper properties for form
  tagsString: string = '';
  variantsString: string = '';
  modifiersString: string = '';

  constructor(private menuService: MenuService, private categoryService: MenuCategoryService) {}

  ngOnInit() {
    this.loadMenuItems();

    // Load categories
    this.categoryService.getCategories().subscribe(categories => {
      console.log('MenuManagement: Loaded categories from service:', categories);
      this.categories = categories.filter(cat => cat.active); // Only show active categories
      console.log('MenuManagement: Filtered active categories:', this.categories);
      console.log('MenuManagement: Categories available for dropdown:', this.categories.map(c => ({ id: c.id, name: c.name })));
    });
  }

  loadMenuItems() {
    this.menuItems$ = this.menuService.getMenuItems();
    this.menuItems$.subscribe(items => {
      console.log('Loaded menu items:', items);
      this.menuItems = items;
      this.applyFilters();
    });
  }

  applyFilters() {
    console.log('Applying filters - selectedCategory:', this.selectedCategory, 'searchTerm:', this.searchTerm);
    this.filteredItems = this.menuItems.filter(item => {
      const matchesCategory = this.selectedCategory === 'all' || item.categoryId === this.selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            item.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      console.log('Item:', item.name, 'categoryId:', item.categoryId, 'matchesCategory:', matchesCategory, 'matchesSearch:', matchesSearch);
      return matchesCategory && matchesSearch;
    });
    console.log('Filtered items count:', this.filteredItems.length);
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
    // Convert arrays to strings for form
    this.tagsString = item.tags ? item.tags.join(', ') : '';
    this.variantsString = item.variants ? item.variants.map(v => `${v.name}:${v.price}`).join(', ') : '';
    this.modifiersString = item.modifiers ? item.modifiers.map(m => `${m.name}:${m.price || 0}`).join(', ') : '';
  }

  saveItem() {
    if (!this.newItem.name || !this.newItem.description || !this.newItem.categoryId || this.newItem.price === undefined) {
      this.errorMessage = 'Por favor complete todos los campos requeridos';
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    if (this.editingItem) {
      // Update existing item
      this.menuService.updateMenuItem(this.editingItem.id, this.newItem).then(() => {
        this.successMessage = 'Plato actualizado exitosamente';
        this.cancelEdit();
        setTimeout(() => this.successMessage = '', 3000);
      }).catch((error) => {
        console.error('Error updating item:', error);
        this.errorMessage = 'Error al actualizar el plato';
      }).finally(() => {
        this.isLoading = false;
      });
    } else {
      // Convert strings to arrays
      const tags = this.tagsString ? this.tagsString.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
      const variants = this.variantsString ? this.variantsString.split(',').map(v => {
        const [name, price] = v.trim().split(':');
        return { name: name || '', price: parseFloat(price) || 0 };
      }).filter(v => v.name) : [];
      const modifiers = this.modifiersString ? this.modifiersString.split(',').map(m => {
        const [name, price] = m.trim().split(':');
        return { name: name || '', price: parseFloat(price) || 0 };
      }).filter(m => m.name) : [];

      // Add new item
      const itemToAdd = {
        restaurantId: '1', // Default restaurant ID
        categoryId: this.newItem.categoryId!,
        name: this.newItem.name!,
        description: this.newItem.description!,
        price: this.newItem.price!,
        image: this.newItem.image || '',
        tags: tags,
        variants: variants,
        modifiers: modifiers,
        isAvailable: this.newItem.isAvailable ?? true
      };
      this.menuService.addMenuItem(itemToAdd).then((id) => {
        console.log('Item added with ID:', id);
        this.successMessage = 'Plato agregado exitosamente';
        this.cancelEdit();
        setTimeout(() => this.successMessage = '', 3000);
      }).catch((error) => {
        console.error('Error adding item:', error);
        this.errorMessage = 'Error al agregar el plato';
      }).finally(() => {
        this.isLoading = false;
      });
    }
  }

  deleteItem(item: MenuItem) {
    if (confirm(`¿Estás seguro de que quieres eliminar "${item.name}"?`)) {
      this.menuService.deleteMenuItem(item.id).then(() => {
        this.successMessage = 'Plato eliminado exitosamente';
        setTimeout(() => this.successMessage = '', 3000);
      }).catch((error) => {
        console.error('Error deleting item:', error);
        this.errorMessage = 'Error al eliminar el plato';
      });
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
      tags: [],
      variants: [],
      modifiers: []
    };
    this.tagsString = '';
    this.variantsString = '';
    this.modifiersString = '';
  }

  toggleAvailability(item: MenuItem) {
    const newAvailability = !item.isAvailable;
    this.menuService.updateMenuItem(item.id, { isAvailable: newAvailability }).then(() => {
      item.isAvailable = newAvailability;
      this.successMessage = `Plato ${newAvailability ? 'habilitado' : 'deshabilitado'} exitosamente`;
      setTimeout(() => this.successMessage = '', 3000);
    }).catch((error) => {
      console.error('Error updating availability:', error);
      this.errorMessage = 'Error al actualizar disponibilidad';
    });
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  }
}