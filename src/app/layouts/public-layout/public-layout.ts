import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-public-layout',
  templateUrl: './public-layout.html',
  styleUrls: ['./public-layout.css'],
  imports: [RouterModule]
})
export class PublicLayoutComponent implements OnInit {
  isLoggedIn: boolean = false;
  isAdmin: boolean = false;

  constructor(private auth: Auth, private router: Router) {}

  ngOnInit() {
    // Check if user is logged in
    const user = this.auth.getCurrentUser();
    this.isLoggedIn = !!user;
    this.isAdmin = user?.role === 'admin';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  goToAdmin() {
    this.router.navigate(['/admin/dashboard']);
  }
}