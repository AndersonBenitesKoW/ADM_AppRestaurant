import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Restaurant } from '../models/restaurant';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {
  private restaurantsSubject = new BehaviorSubject<Restaurant[]>([]);
  public restaurants$ = this.restaurantsSubject.asObservable();

  constructor() {
    // Load restaurants from Firestore on init
    this.loadRestaurantsFromFirestore();
  }

  private async loadRestaurantsFromFirestore() {
    try {
      const restaurantsCollection = collection(db, 'restaurants');
      const restaurantsSnapshot = await getDocs(restaurantsCollection);
      const restaurants: Restaurant[] = [];
      restaurantsSnapshot.forEach(doc => {
        const data = doc.data();
        restaurants.push({
          id: doc.id,
          address: data['address'] || '',
          createdAt: data['createdAt']?.toDate ? data['createdAt'].toDate() : new Date(data['createdAt']),
          logoUrl: data['logoUrl'] || '',
          name: data['name'] || '',
          phone: data['phone'] || '',
          restaurantId: data['restaurantId'] || '',
          taxPercentage: data['taxPercentage'] || 0,
          businessHours: data['businessHours'] || {},
          timeZone: data['timeZone'],
          updatedAt: data['updatedAt']?.toDate ? data['updatedAt'].toDate() : new Date(data['updatedAt'])
        } as Restaurant);
      });
      console.log('Loaded restaurants from Firestore:', restaurants);
      this.restaurantsSubject.next(restaurants);
    } catch (error) {
      console.error('Error loading restaurants from Firestore:', error);
    }
  }

  getRestaurants(): Observable<Restaurant[]> {
    return this.restaurants$;
  }

  async createRestaurant(restaurant: Omit<Restaurant, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    try {
      console.log('RestaurantService.createRestaurant called with:', restaurant);
      const restaurantsCollection = collection(db, 'restaurants');
      const dataToSave = {
        ...restaurant,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(restaurantsCollection, dataToSave);
      console.log('Restaurant created with ID:', docRef.id);
      // Reload restaurants to include the new one
      await this.loadRestaurantsFromFirestore();
      console.log('Restaurants reloaded from Firestore');
    } catch (error) {
      console.error('Error creating restaurant:', error);
      throw error;
    }
  }

  getRestaurantById(id: string): Observable<Restaurant | undefined> {
    return new Observable(observer => {
      const restaurants = this.restaurantsSubject.value;
      const restaurant = restaurants.find(r => r.id === id);
      observer.next(restaurant);
      observer.complete();
    });
  }

  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<void> {
    try {
      const restaurantDoc = doc(db, 'restaurants', id);
      const updateData = {
        ...updates,
        updatedAt: new Date()
      };
      await updateDoc(restaurantDoc, updateData);
      // Update local state
      const currentRestaurants = this.restaurantsSubject.value;
      const updatedRestaurants = currentRestaurants.map(restaurant =>
        restaurant.id === id ? { ...restaurant, ...updates, updatedAt: new Date() } : restaurant
      );
      this.restaurantsSubject.next(updatedRestaurants);
    } catch (error) {
      console.error('Error updating restaurant:', error);
      throw error;
    }
  }

  async deleteRestaurant(id: string): Promise<void> {
    try {
      const restaurantDoc = doc(db, 'restaurants', id);
      await deleteDoc(restaurantDoc);
      // Update local state
      const currentRestaurants = this.restaurantsSubject.value;
      const filteredRestaurants = currentRestaurants.filter(restaurant => restaurant.id !== id);
      this.restaurantsSubject.next(filteredRestaurants);
    } catch (error) {
      console.error('Error deleting restaurant:', error);
      throw error;
    }
  }
}