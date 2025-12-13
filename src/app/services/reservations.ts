import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Reservation } from '../models/reservation';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class ReservationsService {
  private reservationsSubject = new BehaviorSubject<Reservation[]>([]);
  public reservations$ = this.reservationsSubject.asObservable();

  constructor() {
    // Load reservations from Firestore on init
    this.loadReservationsFromFirestore();
  }

  private async loadReservationsFromFirestore() {
    try {
      const reservationsCollection = collection(db, 'reservations');
      const reservationsSnapshot = await getDocs(reservationsCollection);
      const reservations: Reservation[] = [];
      reservationsSnapshot.forEach(doc => {
        const data = doc.data();
        reservations.push({
          id: doc.id,
          restaurantId: data['restaurantId'] || '',
          branchId: data['branchId'] || '',
          customerName: data['customerName'] || '',
          customerPhone: data['customerPhone'] || '',
          date: data['date'] || '',
          time: data['time'] || '',
          peopleCount: data['peopleCount'] || 1,
          notes: data['notes'] || '',
          status: data['status'] || 'pending',
          createdAt: data['createdAt']?.toDate ? data['createdAt'].toDate() : new Date(data['createdAt'])
        } as Reservation);
      });
      console.log('Loaded reservations from Firestore:', reservations);
      this.reservationsSubject.next(reservations);
    } catch (error) {
      console.error('Error loading reservations from Firestore:', error);
    }
  }

  getReservations(): Observable<Reservation[]> {
    return this.reservations$;
  }

  getReservationById(id: string): Observable<Reservation | undefined> {
    return new Observable(observer => {
      const reservations = this.reservationsSubject.value;
      const reservation = reservations.find(r => r.id === id);
      observer.next(reservation);
      observer.complete();
    });
  }

  async createReservation(reservation: Omit<Reservation, 'id' | 'createdAt'>): Promise<void> {
    try {
      console.log('ReservationsService.createReservation called with:', reservation);
      const reservationsCollection = collection(db, 'reservations');
      const dataToSave = {
        ...reservation,
        createdAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(reservationsCollection, dataToSave);
      console.log('Reservation created with ID:', docRef.id);
      // Reload reservations to include the new one
      await this.loadReservationsFromFirestore();
      console.log('Reservations reloaded from Firestore after create');
    } catch (error) {
      console.error('Error creating reservation:', error);
      throw error;
    }
  }

  async updateReservationStatus(reservationId: string, status: Reservation['status']): Promise<void> {
    try {
      const reservationDoc = doc(db, 'reservations', reservationId);
      const updateData = {
        status
      };
      await updateDoc(reservationDoc, updateData);
      // Update local state
      const currentReservations = this.reservationsSubject.value;
      const updatedReservations = currentReservations.map(reservation =>
        reservation.id === reservationId ? { ...reservation, status } : reservation
      );
      this.reservationsSubject.next(updatedReservations);
    } catch (error) {
      console.error('Error updating reservation status:', error);
      throw error;
    }
  }

  getReservationsByStatus(status: Reservation['status']): Observable<Reservation[]> {
    return new Observable(observer => {
      const reservations = this.reservationsSubject.value.filter(reservation => reservation.status === status);
      observer.next(reservations);
      observer.complete();
    });
  }

  getReservationsByDate(date: string): Observable<Reservation[]> {
    return new Observable(observer => {
      const reservations = this.reservationsSubject.value.filter(reservation => reservation.date === date);
      observer.next(reservations);
      observer.complete();
    });
  }
}