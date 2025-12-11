import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PaymentService, PaymentMethod, PaymentResult, Receipt } from '../../../services/payment';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  items: OrderItem[];
  total: number;
}

@Component({
  selector: 'app-payment',
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class Payment implements OnInit {
  @Input() currentOrder: Order | null = null;

  selectedMethod: PaymentMethod | null = null;
  isProcessing: boolean = false;
  paymentResult: PaymentResult | null = null;
  errorMessage: string = '';

  // Cash payment
  cashReceived: number = 0;
  change: number = 0;

  // Card payment
  cardNumber: string = '';
  cardExpiry: string = '';
  cardCVV: string = '';
  cardName: string = '';

  // Mobile payment
  mobileNumber: string = '';
  mobileApp: string = 'yape';

  // Transfer payment
  transferCode: string = '';

  constructor(
    private paymentService: PaymentService,
    private router: Router
  ) {}

  ngOnInit() {
    if (!this.currentOrder) {
      // For demo purposes, create a sample order
      this.currentOrder = {
        id: 'ORD001',
        items: [
          { name: 'Lomo Saltado', quantity: 2, price: 28.00 },
          { name: 'Ceviche', quantity: 1, price: 32.00 },
          { name: 'Inca Kola', quantity: 3, price: 2.50 }
        ],
        total: 95.50
      };
    }
  }

  selectPaymentMethod(method: PaymentMethod) {
    this.selectedMethod = method;
    this.errorMessage = '';
    this.resetPaymentData();
  }

  resetPaymentData() {
    this.cashReceived = 0;
    this.change = 0;
    this.cardNumber = '';
    this.cardExpiry = '';
    this.cardCVV = '';
    this.cardName = '';
    this.mobileNumber = '';
    this.transferCode = '';
  }

  calculateSubtotal(): number {
    if (!this.currentOrder?.items) return 0;
    return this.currentOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  calculateTax(): number {
    return this.calculateSubtotal() * 0.18; // 18% IGV
  }

  calculateTotal(): number {
    return this.calculateSubtotal() + this.calculateTax();
  }

  calculateChange() {
    if (this.selectedMethod === 'cash' && this.cashReceived > 0) {
      this.change = this.cashReceived - this.calculateTotal();
    } else {
      this.change = 0;
    }
  }

  formatCardNumber() {
    // Remove spaces and limit to 16 digits
    let value = this.cardNumber.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (value.length > 16) {
      value = value.substr(0, 16);
    }
    // Add spaces every 4 digits
    this.cardNumber = value.replace(/(.{4})/g, '$1 ').trim();
  }

  formatExpiry() {
    let value = this.cardExpiry.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substr(0, 2) + '/' + value.substr(2, 2);
    }
    this.cardExpiry = value;
  }

  getTableName(): string {
    // In a real app, this would come from the order data
    return 'Mesa #1';
  }

  canProcessPayment(): boolean {
    if (!this.selectedMethod || !this.currentOrder) return false;

    const total = this.calculateTotal();

    switch (this.selectedMethod) {
      case 'cash':
        return this.cashReceived >= total;
      case 'card':
        return !!(this.cardNumber && this.cardExpiry && this.cardCVV && this.cardName);
      case 'mobile':
        return !!(this.mobileNumber && this.mobileNumber.length === 9);
      case 'transfer':
        return !!this.transferCode;
      default:
        return false;
    }
  }

  async processPayment() {
    if (!this.canProcessPayment() || !this.currentOrder || !this.selectedMethod) return;

    this.isProcessing = true;
    this.errorMessage = '';

    const paymentData: any = {
      items: this.currentOrder.items
    };

    // Add method-specific data
    switch (this.selectedMethod) {
      case 'cash':
        paymentData.cashReceived = this.cashReceived;
        break;
      case 'card':
        paymentData.cardLastFour = this.cardNumber.slice(-4);
        break;
      case 'mobile':
        paymentData.mobileNumber = this.mobileNumber;
        break;
    }

    try {
      const result = await this.paymentService.processPayment(
        this.currentOrder.id,
        this.calculateTotal(),
        this.selectedMethod,
        paymentData
      );

      this.paymentResult = result;

      if (result.success) {
        // Payment successful
        console.log('Payment processed successfully:', result);
      } else {
        this.errorMessage = result.message || 'Error al procesar el pago';
      }
    } catch (error) {
      this.errorMessage = 'Error de conexión. Inténtelo de nuevo.';
    } finally {
      this.isProcessing = false;
    }
  }

  printReceipt() {
    if (this.paymentResult?.receipt) {
      this.paymentService.printReceipt(this.paymentResult.receipt);
    }
  }

  newPayment() {
    this.paymentResult = null;
    this.selectedMethod = null;
    this.resetPaymentData();
    this.errorMessage = '';
  }

  goBack() {
    this.router.navigate(['/pos/tables']);
  }
}