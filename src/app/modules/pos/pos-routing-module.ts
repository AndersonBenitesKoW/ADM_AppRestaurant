import { Routes } from '@angular/router';
import { PosLayoutComponent } from '../../layouts/pos-layout/pos-layout';
import { Orders } from './orders/orders';
import { Tables } from './tables/tables';

export const routes: Routes = [
  {
    path: '',
    component: PosLayoutComponent,
    children: [
      { path: 'orders', component: Orders },
      { path: 'tables', component: Tables },
      { path: '', redirectTo: 'orders', pathMatch: 'full' }
    ]
  }
];
