import { Routes } from '@angular/router';
import { PosLayoutComponent } from '../../layouts/pos-layout/pos-layout';
import { Orders } from './orders/orders';
import { Tables } from './tables/tables';
import { Payment } from './payment/payment';

export const routes: Routes = [
  {
    path: '',
    component: PosLayoutComponent,
    children: [
      { path: 'orders', component: Orders },
      { path: 'tables', component: Tables },
      { path: 'payment', component: Payment },
      { path: '', redirectTo: 'tables', pathMatch: 'full' }
    ]
  }
];
