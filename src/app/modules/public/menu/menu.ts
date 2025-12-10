import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu.js';
import { CartService } from '../../../services/cart.js';
import { MenuItem } from '../../../models/menu-item.js';

@Component({
  selector: 'app-menu',
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();

  constructor(private menuService: MenuService, private cartService: CartService) {}

  ngOnInit() {
    this.menuItems$ = this.menuService.getMenuItems();
  }

  addToCart(item: MenuItem) {
    this.cartService.addToCart(item);
  }

  getCartItemCount(): number {
    return this.cartService.getCartItemCount();
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }
}
