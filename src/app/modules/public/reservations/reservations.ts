import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reservations',
  imports: [CommonModule, FormsModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css',
})
export class Reservations {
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

  onSubmit() {
    if (!this.name || !this.email || !this.phone || !this.date || !this.time) {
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

    // Simulate reservation submission
    setTimeout(() => {
      this.isLoading = false;
      this.successMessage = '¡Reserva realizada con éxito! Recibirás una confirmación por email con todos los detalles.';
      // Reset form
      this.resetForm();
    }, 2000);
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