import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { Auth, UserRole } from '../../services/auth';

@Component({
  selector: 'app-pos-layout',
  templateUrl: './pos-layout.html',
  styleUrls: ['./pos-layout.css'],
  imports: [RouterModule]
})
export class PosLayoutComponent {
  constructor(private auth: Auth, private router: Router) {}

  getUserRole(): UserRole | null {
    return this.auth.getUserRole();
  }

  getCurrentUser() {
    return this.auth.getCurrentUser();
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'admin';
  }

  isWaiter(): boolean {
    return this.getUserRole() === 'waiter';
  }

  isCook(): boolean {
    return this.getUserRole() === 'cook';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}