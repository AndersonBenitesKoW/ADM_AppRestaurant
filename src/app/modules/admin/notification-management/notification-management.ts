import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { NotificationService } from '../../../services/notification';
import { Notification } from '../../../models/notification';

@Component({
  selector: 'app-notification-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './notification-management.html',
  styleUrl: './notification-management.css',
})
export class NotificationManagement implements OnInit {
  notifications$: Observable<Notification[]> = new Observable<Notification[]>();
  searchTerm: string = '';
  searchTerm$ = new BehaviorSubject<string>('');
  filteredNotifications$: Observable<Notification[]>;
  showAddForm: boolean = false;
  editingNotification: Notification | null = null;

  // Form data
  newNotification: Partial<Notification> = {
    userId: '',
    branchId: '',
    type: 'info',
    title: '',
    message: '',
    read: false
  };

  constructor(private notificationService: NotificationService) {
    this.notifications$ = this.notificationService.getNotifications();
    this.filteredNotifications$ = combineLatest([this.notifications$, this.searchTerm$]).pipe(
      map(([notifications, term]) =>
        notifications.filter(notification =>
          notification.title.toLowerCase().includes(term.toLowerCase()) ||
          notification.message.toLowerCase().includes(term.toLowerCase()) ||
          notification.type.toLowerCase().includes(term.toLowerCase())
        )
      )
    );
  }

  ngOnInit() {
    // No need to subscribe manually, using async pipe in template
  }

    onSearch() {
      // Emit the current search term to trigger filtering
      this.searchTerm$.next(this.searchTerm);
    }

  addNewNotification() {
    this.showAddForm = true;
    this.editingNotification = null;
    this.resetForm();
  }

  editNotification(notification: Notification) {
    this.showAddForm = true;
    this.editingNotification = notification;
    this.newNotification = { ...notification };
  }

  async saveNotification() {
    try {
      if (this.editingNotification) {
        // Update existing notification
        console.log('Updating notification:', this.newNotification);
        await this.notificationService.updateNotification(this.editingNotification.id, this.newNotification);
        this.cancelEdit();
      } else {
        // Add new notification
        const notificationToAdd: Omit<Notification, 'id' | 'createdAt'> = {
          userId: this.newNotification.userId || null,
          branchId: this.newNotification.branchId || null,
          type: this.newNotification.type || 'info',
          title: this.newNotification.title || '',
          message: this.newNotification.message || '',
          read: this.newNotification.read || false
        };
        console.log('Adding notification:', notificationToAdd);
        await this.notificationService.createNotification(notificationToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving notification:', error);
      alert('Error al guardar la notificación. Por favor, inténtalo de nuevo.');
    }
  }

  async deleteNotification(notification: Notification) {
    if (confirm(`¿Estás seguro de que quieres eliminar la notificación "${notification.title}"?`)) {
      try {
        await this.notificationService.deleteNotification(notification.id);
        console.log('Notification deleted');
      } catch (error) {
        console.error('Error deleting notification:', error);
        alert('Error al eliminar la notificación. Por favor, inténtalo de nuevo.');
      }
    }
  }

  async toggleReadStatus(notification: Notification) {
    try {
      if (notification.read) {
        await this.notificationService.markAsUnread(notification.id);
      } else {
        await this.notificationService.markAsRead(notification.id);
      }
      console.log('Notification read status toggled');
    } catch (error) {
      console.error('Error toggling read status:', error);
      alert('Error al cambiar el estado de lectura. Por favor, inténtalo de nuevo.');
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingNotification = null;
    this.resetForm();
  }

  private resetForm() {
    this.newNotification = {
      userId: '',
      branchId: '',
      type: 'info',
      title: '',
      message: '',
      read: false
    };
  }
}