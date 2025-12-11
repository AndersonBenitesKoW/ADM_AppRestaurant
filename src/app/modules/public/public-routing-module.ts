import { Routes } from '@angular/router';
import { PublicLayoutComponent } from '../../layouts/public-layout/public-layout';
import { HomeComponent } from './home/home';
import { Login } from './login/login';
import { Register } from './register/register';
import { Menu } from './menu/menu';
import { Dishes } from './dishes/dishes';
import { Reservations } from './reservations/reservations';
import { Cart } from './cart/cart';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        component: HomeComponent
      },
      {
        path: 'login',
        component: Login
      },
      {
        path: 'register',
        component: Register
      },
      {
        path: 'menu',
        component: Menu
      },
      {
        path: 'dishes',
        component: Dishes
      },
      {
        path: 'reservations',
        component: Reservations
      },
      {
        path: 'cart',
        component: Cart
      }
    ]
  }
];
