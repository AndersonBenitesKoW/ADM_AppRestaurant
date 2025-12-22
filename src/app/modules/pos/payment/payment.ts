import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PaymentService, PaymentMethod, PaymentResult, Receipt } from '../../../services/payment';
import { SalesService } from '../../../services/sales';
import { Sale, SaleItem } from '../../../models/sale';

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

  // Card payment
  cardNumber: string = '';
  cardExpiry: string = '';
  cardCVV: string = '';
  cardName: string = '';

  // Mobile payment (Yape)
  mobileNumber: string = '';

  constructor(
    private paymentService: PaymentService,
    private salesService: SalesService,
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
    this.cardNumber = '';
    this.cardExpiry = '';
    this.cardCVV = '';
    this.cardName = '';
    this.mobileNumber = '';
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

    switch (this.selectedMethod) {
      case 'card':
        return this.validateCard();
      case 'mobile':
        return !!(this.mobileNumber && this.mobileNumber.length === 9 && this.mobileNumber.startsWith('9'));
      default:
        return false;
    }
  }

  private validateCard(): boolean {
    if (!this.cardNumber || !this.cardExpiry || !this.cardCVV || !this.cardName) return false;

    // Basic card number validation (16 digits)
    const cardNum = this.cardNumber.replace(/\s+/g, '');
    if (cardNum.length !== 16 || !/^\d+$/.test(cardNum)) return false;

    // Basic expiry validation (MM/YY)
    const expiry = this.cardExpiry.replace(/\D/g, '');
    if (expiry.length !== 4) return false;
    const month = parseInt(expiry.substr(0, 2));
    const year = parseInt('20' + expiry.substr(2, 2));
    const now = new Date();
    const expiryDate = new Date(year, month - 1);
    if (month < 1 || month > 12 || expiryDate < now) return false;

    // Basic CVV validation (3-4 digits)
    if (!/^\d{3,4}$/.test(this.cardCVV)) return false;

    // Name validation (at least 2 words)
    if (this.cardName.trim().split(' ').length < 2) return false;

    return true;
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

        // Save sale to Firebase
        const saleItems: SaleItem[] = this.currentOrder!.items.map(item => {
          const itemSubtotal = item.price * item.quantity;
          const itemTax = itemSubtotal * 0.18;
          const itemTotal = itemSubtotal + itemTax;
          return {
            itemId: item.name, // Using name as itemId for simplicity
            name: item.name,
            price: item.price,
            qty: item.quantity,
            tax: itemTax,
            total: itemTotal
          };
        });

        const saleData: Omit<Sale, 'saleId' | 'createdAt'> = {
          orderId: this.currentOrder!.id,
          tableId: null,
          customerId: null,
          branchId: 'default', // TODO: Get from current branch
          restaurantId: 'default', // TODO: Get from current restaurant
          items: saleItems,
          subtotal: this.calculateSubtotal(),
          tax: this.calculateTax(),
          total: this.calculateTotal(),
          paymentMethod: this.selectedMethod!,
          paymentStatus: 'completed',
          saleDate: new Date()
        };

        try {
          await this.salesService.createSale(saleData);
          console.log('Sale saved to Firebase');
        } catch (saleError) {
          console.error('Error saving sale:', saleError);
          // Optionally show error to user, but payment was successful
        }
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