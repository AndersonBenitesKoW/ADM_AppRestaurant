import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MenuCategoryService } from '../../../services/menu-category';
import { MenuCategory } from '../../../models/menu-category';

@Component({
  selector: 'app-menu-category-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu-category-management.html',
  styleUrl: './menu-category-management.css',
})
export class MenuCategoryManagement implements OnInit {
  categories$: Observable<MenuCategory[]> = new Observable<MenuCategory[]>();
  categories: MenuCategory[] = [];
  filteredCategories: MenuCategory[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingCategory: MenuCategory | null = null;

  // Form data
  newCategory: Partial<MenuCategory> = {
    name: '',
    active: true
  };

  constructor(private categoryService: MenuCategoryService) {}

  ngOnInit() {
    this.categories$ = this.categoryService.getCategories();
    this.categories$.subscribe(categories => {
      this.categories = categories;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredCategories = this.categories.filter(category => {
      const matchesSearch = category.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewCategory() {
    this.showAddForm = true;
    this.editingCategory = null;
    this.resetForm();
  }

  editCategory(category: MenuCategory) {
    this.showAddForm = true;
    this.editingCategory = category;
    this.newCategory = { ...category };
  }

  async saveCategory() {
    try {
      console.log('saveCategory called with newCategory:', this.newCategory);
      if (this.editingCategory) {
        // Update existing category
        console.log('Updating category:', this.newCategory);
        await this.categoryService.updateCategory(this.editingCategory.id, this.newCategory);
        console.log('Category updated successfully');
        this.cancelEdit();
      } else {
        // Add new category
        const categoryToAdd: Omit<MenuCategory, 'id' | 'createdAt' | 'updatedAt'> = {
          ...this.newCategory,
          restaurantId: 'default', // TODO: Get from context
          name: this.newCategory.name || '',
          active: this.newCategory.active ?? true
        };
        console.log('About to create category:', categoryToAdd);
        await this.categoryService.createCategory(categoryToAdd);
        console.log('Category created successfully');
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving category:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      alert(`Error al guardar la categoría: ${errorMessage}. Por favor, inténtalo de nuevo.`);
    }
  }

  async deleteCategory(category: MenuCategory) {
    if (confirm(`¿Estás seguro de que quieres eliminar la categoría "${category.name}"?`)) {
      try {
        await this.categoryService.deleteCategory(category.id);
        console.log('Category deleted');
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Error al eliminar la categoría. Por favor, inténtalo de nuevo.');
      }
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingCategory = null;
    this.resetForm();
  }

  private resetForm() {
    this.newCategory = {
      name: '',
      active: true
    };
  }
}