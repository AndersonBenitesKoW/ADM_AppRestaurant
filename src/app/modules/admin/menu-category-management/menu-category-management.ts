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
    order: 0,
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

  saveCategory() {
    if (this.editingCategory) {
      // Update existing category
      console.log('Updating category:', this.newCategory);
      this.categoryService.updateCategory(this.editingCategory.id, this.newCategory).then(() => {
        this.cancelEdit();
      });
    } else {
      // Add new category
      const categoryToAdd: MenuCategory = {
        ...this.newCategory,
        id: Date.now().toString(),
        restaurantId: 'default' // TODO: Get from context
      } as MenuCategory;
      console.log('Adding category:', categoryToAdd);
      this.categoryService.createCategory(categoryToAdd).then(() => {
        this.cancelEdit();
      });
    }
  }

  deleteCategory(category: MenuCategory) {
    if (confirm(`¿Estás seguro de que quieres eliminar la categoría "${category.name}"?`)) {
      this.categoryService.deleteCategory(category.id).then(() => {
        console.log('Category deleted');
      });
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
      order: 0,
      active: true
    };
  }
}