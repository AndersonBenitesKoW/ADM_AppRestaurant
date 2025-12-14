import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from '../../layouts/admin-layout/admin-layout';
import { Dashboard } from './dashboard/dashboard';
import { MenuManagement } from './menu-management/menu-management';
import { UserManagement } from './user-management/user-management';
import { CustomerManagement } from './customer-management/customer-management';
import { BranchManagement } from './branch-management/branch-management';
import { RestaurantManagementComponent } from './restaurant-management/restaurant-management';
import { StockMovementManagement } from './stock-movement-management/stock-movement-management';
import { MenuCategoryManagement } from './menu-category-management/menu-category-management';
import { PromotionManagement } from './promotion-management/promotion-management';
import { TableManagement } from './table-management/table-management';
import { NotificationManagement } from './notification-management/notification-management';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'menu-management', component: MenuManagement },
      { path: 'user-management', component: UserManagement },
      { path: 'customer-management', component: CustomerManagement },
      { path: 'branch-management', component: BranchManagement },
      { path: 'restaurant-management', component: RestaurantManagementComponent },
      { path: 'stock-movement-management', component: StockMovementManagement },
      { path: 'menu-category-management', component: MenuCategoryManagement },
      { path: 'promotion-management', component: PromotionManagement },
      { path: 'table-management', component: TableManagement },
      { path: 'notification-management', component: NotificationManagement },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
