import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../../../services/cart';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  cartItems: CartItem[] = [];
  deliveryType: string = 'pickup';
  orderNotes: string = '';
  isUpdating: boolean = false;
  isClearing: boolean = false;
  isProcessing: boolean = false;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.loadCartItems();
  }

  private loadCartItems() {
    this.cartItems = this.cartService.getCartItems();
  }

  updateQuantity(itemId: string, quantity: number) {
    if (this.isUpdating) return;

    this.isUpdating = true;
    this.cartService.updateQuantity(itemId, quantity);
    this.loadCartItems();

    setTimeout(() => {
      this.isUpdating = false;
    }, 300);
  }

  removeItem(itemId: string) {
    if (this.isUpdating) return;

    this.isUpdating = true;
    this.cartService.removeFromCart(itemId);
    this.loadCartItems();

    setTimeout(() => {
      this.isUpdating = false;
    }, 300);
  }

  clearCart() {
    if (this.isClearing) return;

    this.isClearing = true;
    this.cartService.clearCart();
    this.loadCartItems();

    setTimeout(() => {
      this.isClearing = false;
    }, 500);
  }

  getTotal(): number {
    return this.cartService.getCartTotal();
  }

  getSubtotal(): number {
    return this.cartService.getCartTotal();
  }

  getItemCount(): number {
    return this.cartService.getCartItemCount();
  }

  getDeliveryFee(): number {
    return this.deliveryType === 'delivery' ? 5.00 : 0;
  }

  getServiceFee(): number {
    return 2.00; // Fixed service fee
  }

  getTagClass(tag: string): string {
    const tagClasses: { [key: string]: string } = {
      'popular': 'badge bg-warning text-dark',
      'spicy': 'badge bg-danger',
      'vegetarian': 'badge bg-success',
      'gluten-free': 'badge bg-info',
      'new': 'badge bg-primary'
    };
    return tagClasses[tag] || 'badge bg-secondary';
  }

  scrollToCheckout() {
    const element = document.getElementById('checkoutSection');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  proceedToCheckout() {
    if (this.isProcessing) return;

    this.isProcessing = true;

    // Simulate checkout process
    setTimeout(() => {
      this.isProcessing = false;
      alert('Funcionalidad de pago próximamente disponible. ¡Gracias por tu pedido!');
    }, 2000);
  }
}
