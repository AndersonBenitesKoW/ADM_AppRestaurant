import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Promotion } from '../models/promotion';

@Injectable({
  providedIn: 'root'
})
export class PromotionsService {
  private promotionsSubject = new BehaviorSubject<Promotion[]>([]);
  public promotions$ = this.promotionsSubject.asObservable();

  constructor() { }

  getPromotions(): Observable<Promotion[]> {
    return this.promotions$;
  }

  getActivePromotions(): Observable<Promotion[]> {
    return new Observable(observer => {
      const now = new Date();
      const promotions = this.promotionsSubject.value.filter(promo =>
        promo.active &&
        promo.startDate <= now &&
        promo.endDate > now
      );
      observer.next(promotions);
      observer.complete();
    });
  }

  getPromotionById(id: string): Observable<Promotion | undefined> {
    return new Observable(observer => {
      const promotions = this.promotionsSubject.value;
      const promotion = promotions.find(p => p.id === id);
      observer.next(promotion);
      observer.complete();
    });
  }

  createPromotion(promotion: Promotion): Promise<void> {
    return new Promise((resolve) => {
      const currentPromotions = this.promotionsSubject.value;
      this.promotionsSubject.next([...currentPromotions, promotion]);
      resolve();
    });
  }

  updatePromotion(id: string, updates: Partial<Promotion>): Promise<void> {
    return new Promise((resolve) => {
      const currentPromotions = this.promotionsSubject.value;
      const updatedPromotions = currentPromotions.map(promo =>
        promo.id === id ? { ...promo, ...updates } : promo
      );
      this.promotionsSubject.next(updatedPromotions);
      resolve();
    });
  }

  deletePromotion(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentPromotions = this.promotionsSubject.value;
      const filteredPromotions = currentPromotions.filter(promo => promo.id !== id);
      this.promotionsSubject.next(filteredPromotions);
      resolve();
    });
  }

  togglePromotionStatus(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentPromotions = this.promotionsSubject.value;
      const updatedPromotions = currentPromotions.map(promo =>
        promo.id === id ? { ...promo, active: !promo.active } : promo
      );
      this.promotionsSubject.next(updatedPromotions);
      resolve();
    });
  }
}