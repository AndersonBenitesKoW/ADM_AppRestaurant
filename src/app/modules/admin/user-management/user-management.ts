import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppUser } from '../../../models/user';
import { UserService } from '../../../services/user';

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  users: AppUser[] = [];
  isLoading: boolean = false;
  showCreateForm: boolean = false;
  editingUser: AppUser | null = null;
  successMessage: string = '';
  errorMessage: string = '';

  // Form fields
  nombre: string = '';
  apellidos: string = '';
  newUser: any = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'staff',
    restaurantId: '1',
    branchId: null
  };

  editingNombre: string = '';
  editingApellidos: string = '';

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.userService.getUsers().subscribe(users => {
      console.log('Users received in component:', users);
      this.users = users;
      this.isLoading = false;
    });
  }

  createUser() {
    console.log('createUser called');
    console.log('Form data:', {
      nombre: this.nombre,
      apellidos: this.apellidos,
      newUser: this.newUser
    });

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.nombre || !this.apellidos || !this.newUser.email || !this.newUser.password || !this.newUser.role) {
      console.log('Validation failed - missing required fields');
      this.errorMessage = 'Por favor complete todos los campos requeridos';
      return;
    }

    this.newUser.firstName = this.nombre;
    this.newUser.lastName = this.apellidos;
    console.log('User data to send:', this.newUser);

    this.userService.createUser(this.newUser as Omit<AppUser, 'id' | 'createdAt'>).then(() => {
      console.log('User created successfully');
      alert('Usuario creado exitosamente');
      this.nombre = '';
      this.apellidos = '';
      this.newUser = { firstName: '', lastName: '', email: '', password: '', role: 'staff', restaurantId: '1', branchId: null };
      this.showCreateForm = false;
      this.loadUsers();
    }).catch((error) => {
      console.error('Error creating user:', error);
      alert('Error al crear el usuario');
    });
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
      this.loadUsers();
    });
  }

  deleteUser(user: AppUser) {
    if (confirm(`¿Está seguro de eliminar al usuario ${this.getFullName(user)}?`)) {
      this.userService.deleteUser(user.id).then(() => {
        this.loadUsers();
      });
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
}