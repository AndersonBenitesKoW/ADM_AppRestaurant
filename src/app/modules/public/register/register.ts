import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  form: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: Auth,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      apellidos: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {}

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ ...confirmPassword.errors, mismatch: true });
    } else if (confirmPassword?.hasError('mismatch')) {
      const errors = { ...confirmPassword.errors };
      delete errors['mismatch'];
      confirmPassword.setErrors(Object.keys(errors).length ? errors : null);
    }
    return null;
  }

  getPasswordStrength(): number {
    const password = this.form.get('password')?.value || '';
    let strength = 0;
    if (password.length >= 6) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    return strength;
  }

  getProgressClass(): string {
    const strength = this.getPasswordStrength();
    if (strength < 2) return 'bg-danger';
    if (strength < 4) return 'bg-warning';
    return 'bg-success';
  }

  togglePasswordVisibility(field: string) {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
      const input = document.getElementById('password') as HTMLInputElement;
      if (input) input.type = this.showPassword ? 'text' : 'password';
    } else if (field === 'confirmPassword') {
      this.showConfirmPassword = !this.showConfirmPassword;
      const input = document.getElementById('confirmPassword') as HTMLInputElement;
      if (input) input.type = this.showConfirmPassword ? 'text' : 'password';
    }
  }

  onSubmit() {
    console.log('Form submitted');
    console.log('Form valid:', this.form.valid);
    console.log('Form value:', this.form.value);
    if (this.form.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const { nombre, apellidos, email, password } = this.form.value;
      console.log('Nombre:', nombre, 'Apellidos:', apellidos, 'Email:', email, 'Password:', password);

      // Determine role based on email
      let role: string = 'cliente';
      if (email.includes('admin')) {
        role = 'admin';
      } else if (email.includes('staff')) {
        role = 'staff';
      } else if (email.includes('cocinero') || email.includes('cook')) {
        role = 'cocinero';
      }

      const user = {
        restaurantId: '1', // automático
        branchId: null, // automático
        firstName: nombre,
        lastName: apellidos,
        email,
        password,
        role
      };
      console.log('User to create:', user);
      this.userService.createUser(user).then(() => {
        console.log('User created successfully');
        // Auto-login after registration
        this.authService.login(email, password).then(loginResult => {
          if (loginResult.success) {
            console.log('Auto-login successful');
            this.isLoading = false;
            this.successMessage = 'Registro exitoso. Bienvenido!';
            setTimeout(() => {
              this.router.navigate(['/']);
            }, 2000);
          } else {
            console.error('Auto-login failed');
            this.isLoading = false;
            this.errorMessage = 'Registro exitoso, pero error al iniciar sesión automáticamente. Por favor inicia sesión manualmente.';
            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 2000);
          }
        });
      }).catch((error) => {
        console.error('Error creating user:', error);
        this.isLoading = false;
        this.errorMessage = 'Error de conexión';
      });
    } else {
      console.log('Form invalid');
      this.form.markAllAsTouched();
      this.errorMessage = 'Por favor complete todos los campos correctamente';
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}