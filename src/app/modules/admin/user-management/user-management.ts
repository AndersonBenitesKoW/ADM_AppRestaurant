import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { AppUser } from '../../../models/user';
import { UserService } from '../../../services/user';
import { BranchService } from '../../../services/branch';
import { RestaurantService } from '../../../services/restaurant';
import { Branch } from '../../../models/branch';
import { Restaurant } from '../../../models/restaurant';

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  users$: Observable<AppUser[]> = new Observable<AppUser[]>();
  branches$: Observable<Branch[]> = new Observable<Branch[]>();
  restaurants$: Observable<Restaurant[]> = new Observable<Restaurant[]>();
  isLoading: boolean = false;
  showCreateForm: boolean = false;
  editingUser: AppUser | null = null;
  successMessage: string = '';
  errorMessage: string = '';
  generatedPassword: string = '';
  showPassword: boolean = false;

  // Form fields
  nombre: string = '';
  apellidos: string = '';
  newUser: any = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'waiter',
    restaurantId: '',
    branchId: null
  };

  editingNombre: string = '';
  editingApellidos: string = '';

  constructor(private userService: UserService, private branchService: BranchService, private restaurantService: RestaurantService) {}

  createUser() {
    console.log('createUser called');
    console.log('Form data:', {
      nombre: this.nombre,
      apellidos: this.apellidos,
      newUser: this.newUser
    });

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.nombre || !this.apellidos || !this.newUser.email || !this.newUser.role || !this.newUser.restaurantId || !this.newUser.branchId) {
      console.log('Validation failed - missing required fields');
      this.errorMessage = 'Por favor complete todos los campos requeridos';
      return;
    }

    // Generate random password
    const generatedPassword = this.newUser.password || this.generatePassword();
    this.newUser.password = generatedPassword;
    this.newUser.firstName = this.nombre;
    this.newUser.lastName = this.apellidos;
    console.log('User data to send:', this.newUser);

    this.userService.createUser(this.newUser as Omit<AppUser, 'id' | 'createdAt'>).then(() => {
      console.log('User created successfully');
      this.successMessage = 'Usuario creado exitosamente';
      this.generatedPassword = this.newUser.password;
      this.nombre = '';
      this.apellidos = '';
      this.newUser = { firstName: '', lastName: '', email: '', password: '', role: 'waiter', restaurantId: '', branchId: null };
      this.showCreateForm = false;
    }).catch((error) => {
      console.error('Error creating user:', error);
      this.errorMessage = 'Error al crear el usuario';
    });
  }

  generatePassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  generateAndShowPassword() {
    this.newUser.password = this.generatePassword();
  }

  editUser(user: AppUser) {
    this.editingUser = { ...user };
    this.editingNombre = user.firstName || '';
    this.editingApellidos = user.lastName || '';
  }

  updateUser() {
    if (!this.editingUser) return;

    this.editingUser!.firstName = this.editingNombre;
    this.editingUser!.lastName = this.editingApellidos;

    this.userService.updateUser(this.editingUser.id, this.editingUser).then(() => {
      this.editingUser = null;
      this.editingNombre = '';
      this.editingApellidos = '';
    });
  }

  deleteUser(user: AppUser) {
    if (confirm(`¿Está seguro de eliminar al usuario ${this.getFullName(user)}?`)) {
      this.userService.deleteUser(user.id);
    }
  }

  cancelEdit() {
    this.editingUser = null;
  }

  getFullName(user: AppUser): string {
    const first = user.firstName?.trim() || '';
    const last = user.lastName?.trim() || '';
    return `${first} ${last}`.trim();
  }

  getRoleLabel(role: string): string {
    const labels = {
      admin: 'Admin',
      cook: 'Cocinero',
      waiter: 'Mozo',
      user: 'Cliente'
    };
    return labels[role as keyof typeof labels] || role;
  }

  branches: Branch[] = [];
  restaurants: Restaurant[] = [];

  ngOnInit() {
    this.users$ = this.userService.getUsers();
    this.branches$ = this.branchService.getBranches();
    this.restaurants$ = this.restaurantService.getRestaurants();
    this.branches$.subscribe(branches => this.branches = branches);
    this.restaurants$.subscribe(restaurants => this.restaurants = restaurants);
  }

  getBranchName(branchId: string | null): string {
    if (!branchId) return 'N/A';
    const branch = this.branches.find(b => b.id === branchId);
    return branch ? branch.name : branchId;
  }

  getRestaurantName(restaurantId: string): string {
    if (!restaurantId) return 'N/A';
    const restaurant = this.restaurants.find(r => r.restaurantId === restaurantId);
    return restaurant ? restaurant.name : restaurantId;
  }

  getFilteredBranches(restaurantId: string): Branch[] {
    if (!restaurantId) return [];
    return this.branches.filter(branch => branch.restaurantId === restaurantId);
  }
}