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
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  onSubmit() {
    if (!this.name || !this.email || !this.phone || !this.date || !this.time) {
      this.errorMessage = 'Por favor complete todos los campos requeridos';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Simulate reservation submission
    setTimeout(() => {
      this.isLoading = false;
      this.successMessage = '¡Reserva realizada con éxito! Recibirás una confirmación por email.';
      // Reset form
      this.name = '';
      this.email = '';
      this.phone = '';
      this.date = '';
      this.time = '';
      this.guests = 1;
      this.specialRequests = '';
    }, 2000);
  }
}