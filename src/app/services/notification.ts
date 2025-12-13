import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Notification } from '../models/notification';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  constructor() {
    // Load notifications from Firestore on init
    this.loadNotificationsFromFirestore();
  }

  private async loadNotificationsFromFirestore() {
    try {
      const notificationsCollection = collection(db, 'notifications');
      const notificationsSnapshot = await getDocs(notificationsCollection);
      const notifications: Notification[] = [];
      notificationsSnapshot.forEach(doc => {
        const data = doc.data();
        notifications.push({
          id: doc.id,
          userId: data['userId'] || null,
          branchId: data['branchId'] || null,
          type: data['type'] || '',
          title: data['title'] || '',
          message: data['message'] || '',
          read: data['read'] || false,
          createdAt: data['createdAt']?.toDate ? data['createdAt'].toDate() : new Date(data['createdAt'])
        } as Notification);
      });
      console.log('Loaded notifications from Firestore:', notifications);
      this.notificationsSubject.next(notifications);
    } catch (error) {
      console.error('Error loading notifications from Firestore:', error);
    }
  }

  getNotifications(): Observable<Notification[]> {
    return this.notifications$;
  }

  async createNotification(notification: Omit<Notification, 'id' | 'createdAt'>): Promise<void> {
    try {
      console.log('NotificationService.createNotification called with:', notification);
      const notificationsCollection = collection(db, 'notifications');
      const dataToSave = {
        ...notification,
        createdAt: new Date()
      };
      console.log('Data to save to Firestore:', dataToSave);
      const docRef = await addDoc(notificationsCollection, dataToSave);
      console.log('Notification created with ID:', docRef.id);
      // Reload notifications to include the new one
      await this.loadNotificationsFromFirestore();
      console.log('Notifications reloaded from Firestore after create');
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  getNotificationById(id: string): Observable<Notification | undefined> {
    return new Observable(observer => {
      const notifications = this.notificationsSubject.value;
      const notification = notifications.find(n => n.id === id);
      observer.next(notification);
      observer.complete();
    });
  }

  async updateNotification(id: string, updates: Partial<Notification>): Promise<void> {
    try {
      const notificationDoc = doc(db, 'notifications', id);
      await updateDoc(notificationDoc, updates);
      // Update local state
      const currentNotifications = this.notificationsSubject.value;
      const updatedNotifications = currentNotifications.map(notification =>
        notification.id === id ? { ...notification, ...updates } : notification
      );
      this.notificationsSubject.next(updatedNotifications);
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  }

  async deleteNotification(id: string): Promise<void> {
    try {
      const notificationDoc = doc(db, 'notifications', id);
      await deleteDoc(notificationDoc);
      // Update local state
      const currentNotifications = this.notificationsSubject.value;
      const filteredNotifications = currentNotifications.filter(notification => notification.id !== id);
      this.notificationsSubject.next(filteredNotifications);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  async markAsRead(id: string): Promise<void> {
    try {
      await this.updateNotification(id, { read: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAsUnread(id: string): Promise<void> {
    try {
      await this.updateNotification(id, { read: false });
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      throw error;
    }
  }
}