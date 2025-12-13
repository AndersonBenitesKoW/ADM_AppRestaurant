import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RestaurantService } from '../../../services/restaurant';
import { BranchService } from '../../../services/branch';
import { ReservationsService } from '../../../services/reservations';
import { Restaurant } from '../../../models/restaurant';
import { Branch } from '../../../models/branch';

@Component({
  selector: 'app-reservations',
  imports: [CommonModule, FormsModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css',
})
export class Reservations implements OnInit {
  name: string = '';
  email: string = '';
  phone: string = '';
  date: string = '';
  time: string = '';
  guests: number = 1;
  specialRequests: string = '';
  acceptTerms: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  restaurants: Restaurant[] = [];
  branches: Branch[] = [];
  selectedRestaurantId: string = 'default-restaurant-id';
  selectedBranchId: string = 'default-branch-id';

  constructor(
    private restaurantService: RestaurantService,
    private branchService: BranchService,
    private reservationsService: ReservationsService
  ) {}

  ngOnInit() {
    console.log('Reservations ngOnInit called');
    this.restaurantService.getRestaurants().subscribe(restaurants => {
      console.log('Loaded restaurants:', restaurants);
      this.restaurants = restaurants;
      if (restaurants.length > 0) {
        this.selectedRestaurantId = restaurants[0].restaurantId;
        this.loadBranchesForRestaurant(this.selectedRestaurantId);
      }
    });
  }

  loadBranchesForRestaurant(restaurantId: string) {
    this.branchService.getBranches().subscribe(branches => {
      this.branches = branches.filter(branch => branch.restaurantId === restaurantId);
      if (this.branches.length > 0) {
        this.selectedBranchId = this.branches[0].branchId;
      }
    });
  }

  onRestaurantChange() {
    this.loadBranchesForRestaurant(this.selectedRestaurantId);
  }

  async onSubmit() {
    if (!this.name || !this.email || !this.phone || !this.date || !this.time || !this.selectedRestaurantId || !this.selectedBranchId) {
      this.errorMessage = 'Por favor complete todos los campos requeridos';
      return;
    }

    if (!this.acceptTerms) {
      this.errorMessage = 'Debe aceptar los términos y condiciones';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      await this.reservationsService.createReservation({
        restaurantId: this.selectedRestaurantId,
        branchId: this.selectedBranchId,
        customerName: this.name,
        customerPhone: this.phone,
        date: this.date,
        time: this.time,
        peopleCount: this.guests,
        notes: this.specialRequests,
        status: 'pending'
      });
      this.successMessage = '¡Reserva realizada con éxito! Recibirás una confirmación por email con todos los detalles.';
      this.resetForm();
    } catch (error) {
      console.error('Error creating reservation:', error);
      this.errorMessage = 'Error al crear la reserva. Por favor intenta de nuevo.';
    } finally {
      this.isLoading = false;
    }
  }

  resetForm() {
    this.name = '';
    this.email = '';
    this.phone = '';
    this.date = '';
    this.time = '';
    this.guests = 1;
    this.specialRequests = '';
    this.acceptTerms = false;
    this.selectedBranchId = '';
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  onDateChange() {
    // Clear time selection when date changes
    this.time = '';
  }

  scrollToForm() {
    const element = document.getElementById('reservationForm');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}