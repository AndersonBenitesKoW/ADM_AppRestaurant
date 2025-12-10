import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./modules/public/public-routing-module').then(m => m.routes)
  },
  {
    path: 'admin',
    loadChildren: () => import('./modules/admin/admin-routing-module').then(m => m.routes)
  },
  {
    path: 'pos',
    loadChildren: () => import('./modules/pos/pos-routing-module').then(m => m.routes)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
