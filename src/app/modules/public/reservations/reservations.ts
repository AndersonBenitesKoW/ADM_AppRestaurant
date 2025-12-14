import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RestaurantService } from '../../../services/restaurant';
import { BranchService } from '../../../services/branch';
import { ReservationsService } from '../../../services/reservations';
import { Restaurant } from '../../../models/restaurant';
import { Branch } from '../../../models/branch';

@Component({
  selector: 'app-reservations',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css',
})
export class Reservations implements OnInit {
  reservationForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^[\+]?[0-9\-\(\)\s]+$/)]),
    date: new FormControl('', [Validators.required]),
    time: new FormControl('', [Validators.required]),
    guests: new FormControl(1, [Validators.required, Validators.min(1)]),
    specialRequests: new FormControl(''),
    acceptTerms: new FormControl(false, [Validators.requiredTrue])
  });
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
    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      this.errorMessage = 'Por favor complete todos los campos correctamente';
      return;
    }

    if (!this.selectedRestaurantId || !this.selectedBranchId) {
      this.errorMessage = 'Por favor seleccione restaurante y sucursal';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { name, email, phone, date, time, guests, specialRequests } = this.reservationForm.value;

    try {
      await this.reservationsService.createReservation({
        restaurantId: this.selectedRestaurantId,
        branchId: this.selectedBranchId,
        customerName: name,
        customerPhone: phone,
        date: date,
        time: time,
        peopleCount: guests,
        notes: specialRequests,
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
    this.reservationForm.reset({
      name: '',
      email: '',
      phone: '',
      date: '',
      time: '',
      guests: 1,
      specialRequests: '',
      acceptTerms: false
    });
    this.selectedBranchId = '';
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  onDateChange() {
    // Clear time selection when date changes
    this.reservationForm.get('time')?.setValue('');
  }

  scrollToForm() {
    const element = document.getElementById('reservationForm');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}


//rama con cambios  