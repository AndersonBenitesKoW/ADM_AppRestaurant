import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-pos-layout',
  templateUrl: './pos-layout.html',
  styleUrls: ['./pos-layout.css'],
  imports: [RouterModule]
})
export class PosLayoutComponent {
  constructor(private auth: Auth, private router: Router) {}

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}