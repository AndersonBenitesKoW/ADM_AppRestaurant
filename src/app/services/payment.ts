import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  cardLastFour?: string;
  mobileNumber?: string;
  cashReceived?: number;
  change?: number;
  createdAt: Date;
  processedAt?: Date;
}

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'mobile';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface PaymentResult {
  success: boolean;
  payment?: Payment;
  message?: string;
  receipt?: Receipt;
}

export interface Receipt {
  id: string;
  paymentId: string;
  orderId: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentAmount: number;
  change?: number;
  timestamp: Date;
  cashier: string;
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private paymentsSubject = new BehaviorSubject<Payment[]>([]);
  public payments$ = this.paymentsSubject.asObservable();

  constructor() {}

  getPayments(): Observable<Payment[]> {
    return this.payments$;
  }

  processPayment(
    orderId: string,
    amount: number,
    method: PaymentMethod,
    paymentData: any = {}
  ): Promise<PaymentResult> {
    return new Promise((resolve) => {
      // Simulate payment processing
      setTimeout(() => {
        const payment: Payment = {
          id: `PAY${Date.now()}`,
          orderId,
          amount,
          method,
          status: 'processing',
          createdAt: new Date(),
          ...paymentData
        };

        // Simulate different payment outcomes
        const success = Math.random() > 0.1; // 90% success rate

        if (success) {
          payment.status = 'completed';
          payment.processedAt = new Date();
          payment.transactionId = `TXN${Date.now()}`;

          if (method === 'cash') {
            payment.change = paymentData.cashReceived - amount;
          }

          // Add to payments
          const currentPayments = this.paymentsSubject.value;
          this.paymentsSubject.next([...currentPayments, payment]);

          // Generate receipt
          const receipt = this.generateReceipt(payment, paymentData.items || []);

          resolve({
            success: true,
            payment,
            receipt
          });
        } else {
          payment.status = 'failed';
          resolve({
            success: false,
            payment,
            message: 'Payment failed. Please try again.'
          });
        }
      }, 2000); // Simulate 2 second processing
    });
  }

  private generateReceipt(payment: Payment, items: any[]): Receipt {
    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18; // 18% IGV
    const total = subtotal + tax;

    const receipt: Receipt = {
      id: `REC${Date.now()}`,
      paymentId: payment.id,
      orderId: payment.orderId,
      items: items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      })),
      subtotal,
      tax,
      total,
      paymentMethod: payment.method,
      paymentAmount: payment.cashReceived || payment.amount,
      change: payment.change,
      timestamp: new Date(),
      cashier: 'Sistema POS'
    };

    return receipt;
  }

  getPaymentById(id: string): Observable<Payment | undefined> {
    return new Observable(observer => {
      const payments = this.paymentsSubject.value;
      const payment = payments.find(p => p.id === id);
      observer.next(payment);
      observer.complete();
    });
  }

  refundPayment(paymentId: string, amount: number): Promise<PaymentResult> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const currentPayments = this.paymentsSubject.value;
        const paymentIndex = currentPayments.findIndex(p => p.id === paymentId);

        if (paymentIndex === -1) {
          resolve({
            success: false,
            message: 'Payment not found'
          });
          return;
        }

        const originalPayment = currentPayments[paymentIndex];

        // Create refund payment
        const refundPayment: Payment = {
          id: `REF${Date.now()}`,
          orderId: originalPayment.orderId,
          amount: -amount,
          method: originalPayment.method,
          status: 'completed',
          transactionId: `REF${Date.now()}`,
          createdAt: new Date(),
          processedAt: new Date()
        };

        this.paymentsSubject.next([...currentPayments, refundPayment]);

        resolve({
          success: true,
          payment: refundPayment,
          message: 'Refund processed successfully'
        });
      }, 1500);
    });
  }

  getTotalRevenue(): number {
    return this.paymentsSubject.value
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);
  }

  getPaymentsByDateRange(startDate: Date, endDate: Date): Payment[] {
    return this.paymentsSubject.value.filter(p =>
      p.createdAt >= startDate && p.createdAt <= endDate
    );
  }

  printReceipt(receipt: Receipt): void {
    // In a real app, this would send to printer
    console.log('Printing receipt:', receipt);
    // For demo, open print dialog
    window.print();
  }
}