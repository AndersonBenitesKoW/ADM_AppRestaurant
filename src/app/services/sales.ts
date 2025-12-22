import { Injectable } from '@angular/core';
import { collection, addDoc, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../firebase.config';
import { Sale, SaleItem } from '../models/sale';
import { Observable, from, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SalesService {

  async createSale(saleData: Omit<Sale, 'saleId' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'sales'), {
        ...saleData,
        createdAt: Timestamp.now(),
        saleDate: Timestamp.fromDate(saleData.saleDate)
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating sale:', error);
      throw error;
    }
  }

  getSales(): Observable<Sale[]> {
    return from(getDocs(query(collection(db, 'sales'), orderBy('createdAt', 'desc')))).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            saleId: doc.id,
            ...data,
            createdAt: data['createdAt'].toDate(),
            saleDate: data['saleDate'].toDate()
          } as Sale;
        });
      })
    );
  }

  getSalesByDateRange(startDate: Date, endDate: Date): Observable<Sale[]> {
    return from(getDocs(query(
      collection(db, 'sales'),
      where('saleDate', '>=', Timestamp.fromDate(startDate)),
      where('saleDate', '<=', Timestamp.fromDate(endDate)),
      orderBy('saleDate', 'desc')
    ))).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            saleId: doc.id,
            ...data,
            createdAt: data['createdAt'].toDate(),
            saleDate: data['saleDate'].toDate()
          } as Sale;
        });
      })
    );
  }

  getTotalSales(): Observable<number> {
    return this.getSales().pipe(
      map(sales => sales.reduce((total, sale) => total + sale.total, 0))
    );
  }

  getSalesByPaymentMethod(): Observable<{ [key: string]: number }> {
    return this.getSales().pipe(
      map(sales => {
        const methods: { [key: string]: number } = {};
        sales.forEach(sale => {
          if (!methods[sale.paymentMethod]) {
            methods[sale.paymentMethod] = 0;
          }
          methods[sale.paymentMethod] += sale.total;
        });
        return methods;
      })
    );
  }
}