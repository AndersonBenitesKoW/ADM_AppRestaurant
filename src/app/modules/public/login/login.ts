import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth, UserRole } from '../../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    rememberMe: new FormControl(false)
  });
  showPassword: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(private auth: Auth, private router: Router) {}

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Por favor complete todos los campos correctamente';
      return;
    }

    const { email, password } = this.loginForm.value;
    console.log('Login.onSubmit called with email:', email);

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.auth.login(email, password).then(result => {
      console.log('Login result:', result);
      this.isLoading = false;

      if (result.success && result.role) {
        this.successMessage = '¡Inicio de sesión exitoso! Redirigiendo...';
        setTimeout(() => {
          this.redirectBasedOnRole(result.role as UserRole);
        }, 1000);
      } else {
        this.errorMessage = result.message || 'Credenciales inválidas. Verifica tu email y contraseña.';
      }
    }).catch((error) => {
      console.log('Login error:', error);
      this.isLoading = false;
      this.errorMessage = 'Error de conexión. Inténtalo de nuevo.';
    });
  }

  private redirectBasedOnRole(role: UserRole) {
    switch (role) {
      case 'admin':
        this.router.navigate(['/admin']);
        break;
      case 'cook':
        this.router.navigate(['/pos']);
        break;
      case 'waiter':
        this.router.navigate(['/pos']);
        break;
      case 'user':
      default:
        this.router.navigate(['/']);
        break;
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    if (passwordInput) {
      passwordInput.type = this.showPassword ? 'text' : 'password';
    }
  }

  forgotPassword() {
    // TODO: Implement forgot password functionality
    alert('Funcionalidad de recuperación de contraseña próximamente disponible.');
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}