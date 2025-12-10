import { Injectable } from '@angular/core';
import { MenuItem } from '../models/menu-item';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: MenuItem[] = [];

  addToCart(item: MenuItem) {
    this.cart.push(item);
  }

  getCartItemCount(): number {
    return this.cart.length;
  }

  getCartTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.price, 0);
  }
}