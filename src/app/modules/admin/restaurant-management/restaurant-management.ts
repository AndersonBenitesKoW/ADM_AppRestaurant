import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { RestaurantService } from '../../../services/restaurant';
import { Restaurant } from '../../../models/restaurant';

@Component({
  selector: 'app-restaurant-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './restaurant-management.html',
  styleUrl: './restaurant-management.css',
})
export class RestaurantManagement implements OnInit {
  restaurants$: Observable<Restaurant[]> = new Observable<Restaurant[]>();
  restaurants: Restaurant[] = [];
  filteredRestaurants: Restaurant[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingRestaurant: Restaurant | null = null;

  // Form data
  newRestaurant: Partial<Restaurant> = {
    name: '',
    logoUrl: '',
    address: '',
    phone: '',
    restaurantId: '',
    taxPercentage: '0',
    timeZone: ''
  };

  constructor(private restaurantService: RestaurantService) {}

  ngOnInit() {
    this.restaurants$ = this.restaurantService.getRestaurants();
    this.restaurants$.subscribe(restaurants => {
      this.restaurants = restaurants;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredRestaurants = this.restaurants.filter(restaurant => {
      const matchesSearch = restaurant.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            restaurant.address.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            restaurant.phone.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewRestaurant() {
    this.showAddForm = true;
    this.editingRestaurant = null;
    this.resetForm();
  }

  editRestaurant(restaurant: Restaurant) {
    this.showAddForm = true;
    this.editingRestaurant = restaurant;
    this.newRestaurant = { ...restaurant };
  }

  async saveRestaurant() {
    try {
      if (this.editingRestaurant) {
        // Update existing restaurant
        console.log('Updating restaurant:', this.newRestaurant);
        await this.restaurantService.updateRestaurant(this.editingRestaurant.id, this.newRestaurant);
        this.cancelEdit();
      } else {
        // Add new restaurant
        const restaurantToAdd: Omit<Restaurant, 'id' | 'createdAt' | 'updatedAt'> = {
          ...this.newRestaurant,
          name: this.newRestaurant.name || '',
          logoUrl: this.newRestaurant.logoUrl || '',
          address: this.newRestaurant.address || '',
          phone: this.newRestaurant.phone || '',
          restaurantId: this.newRestaurant.restaurantId || '',
          taxPercentage: this.newRestaurant.taxPercentage || '0',
          timeZone: this.newRestaurant.timeZone || ''
        };
        console.log('Adding restaurant:', restaurantToAdd);
        await this.restaurantService.createRestaurant(restaurantToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving restaurant:', error);
      alert('Error al guardar el restaurante. Por favor, inténtalo de nuevo.');
    }
  }

  deleteRestaurant(restaurant: Restaurant) {
    if (confirm(`¿Estás seguro de que quieres eliminar el restaurante "${restaurant.name}"?`)) {
      this.restaurantService.deleteRestaurant(restaurant.id).then(() => {
        console.log('Restaurant deleted');
      }).catch(error => {
        console.error('Error deleting restaurant:', error);
        alert('Error al eliminar el restaurante. Por favor, inténtalo de nuevo.');
      });
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingRestaurant = null;
    this.resetForm();
  }

  private resetForm() {
    this.newRestaurant = {
      name: '',
      logoUrl: '',
      address: '',
      phone: '',
      restaurantId: '',
      taxPercentage: '0',
      timeZone: ''
    };
  }
}