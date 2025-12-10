import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth, UserRole } from '../../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private auth: Auth, private router: Router) {}

  onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor complete todos los campos';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.auth.login(this.email, this.password).then(result => {
      this.isLoading = false;

      if (result.success && result.role) {
        this.redirectBasedOnRole(result.role);
      } else {
        this.errorMessage = 'Credenciales inválidas';
      }
    }).catch(() => {
      this.isLoading = false;
      this.errorMessage = 'Error de conexión';
    });
  }

  private redirectBasedOnRole(role: UserRole) {
    switch (role) {
      case 'admin':
        this.router.navigate(['/admin']);
        break;
      case 'staff':
        this.router.navigate(['/pos']);
        break;
      case 'customer':
      default:
        this.router.navigate(['/']);
        break;
    }
  }
}