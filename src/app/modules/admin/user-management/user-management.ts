import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../../models/user';
import { UserService } from '../../../services/user';

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  users: User[] = [];
  isLoading: boolean = false;
  showCreateForm: boolean = false;
  editingUser: User | null = null;

  // Form fields
  newUser: Partial<User> = {
    name: '',
    email: '',
    role: 'staff',
    restaurantId: '1',
    branchId: null
  };

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.userService.getUsers().subscribe(users => {
      this.users = users;
      this.isLoading = false;
    });
  }

  createUser() {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.role) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    this.userService.createUser(this.newUser as Omit<User, 'id' | 'createdAt'>).then(() => {
      this.newUser = { name: '', email: '', role: 'staff', restaurantId: '1', branchId: null };
      this.showCreateForm = false;
      this.loadUsers();
    });
  }

  editUser(user: User) {
    this.editingUser = { ...user };
  }

  updateUser() {
    if (!this.editingUser) return;

    this.userService.updateUser(this.editingUser.id, this.editingUser).then(() => {
      this.editingUser = null;
      this.loadUsers();
    });
  }

  deleteUser(user: User) {
    if (confirm(`¿Está seguro de eliminar al usuario ${user.name}?`)) {
      this.userService.deleteUser(user.id).then(() => {
        this.loadUsers();
      });
    }
  }

  cancelEdit() {
    this.editingUser = null;
  }
}