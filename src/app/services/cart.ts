import { Injectable } from '@angular/core';
import { MenuItem } from '../models/menu-item';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: CartItem[] = [];

  addToCart(item: MenuItem, quantity: number = 1) {
    const existingItem = this.cart.find(cartItem => cartItem.item.id === item.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.push({ item, quantity });
    }
  }

  removeFromCart(itemId: string) {
    this.cart = this.cart.filter(cartItem => cartItem.item.id !== itemId);
  }

  updateQuantity(itemId: string, quantity: number) {
    const cartItem = this.cart.find(cartItem => cartItem.item.id === itemId);
    if (cartItem) {
      if (quantity <= 0) {
        this.removeFromCart(itemId);
      } else {
        cartItem.quantity = quantity;
      }
    }
  }

  getCartItems(): CartItem[] {
    return this.cart;
  }

  getCartItemCount(): number {
    return this.cart.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
  }

  getCartTotal(): number {
    return this.cart.reduce((sum, cartItem) => sum + (cartItem.item.price * cartItem.quantity), 0);
  }

  clearCart() {
    this.cart = [];
  }
}