import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { PromotionsService } from '../../../services/promotions';
import { Promotion } from '../../../models/promotion';

@Component({
  selector: 'app-promotion-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './promotion-management.html',
  styleUrl: './promotion-management.css',
})
export class PromotionManagement implements OnInit {
  promotions$: Observable<Promotion[]> = new Observable<Promotion[]>();
  promotions: Promotion[] = [];
  filteredPromotions: Promotion[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingPromotion: Promotion | null = null;

  // Form data
  newPromotion: Partial<Promotion> = {
    title: '',
    description: '',
    discountPercentage: 5,
    type: 'porcentaje',
    active: true,
    appliesTo: {},
    validDays: [],
    validHours: { start: '12', end: '22' },
    image: '',
    restaurantId: '001'
  };

  // Helper properties for form
  validDaysString: string = '';
  validHoursStart: string = '12';
  validHoursEnd: string = '22';

  constructor(private promotionsService: PromotionsService) {}

ngOnInit() {
  this.promotions$ = this.promotionsService.getPromotions();

  this.promotions$.subscribe(promotions => {
    this.promotions = promotions;
    this.filteredPromotions = promotions; // ✅ CLAVE
    this.applyFilters();
  });
}

applyFilters() {
  const term = this.searchTerm.toLowerCase();

  this.filteredPromotions = this.promotions.filter(promotion => {
    const title = promotion.title?.toLowerCase() || '';
    const description = promotion.description?.toLowerCase() || '';
    const type = promotion.type?.toLowerCase() || '';

    return (
      title.includes(term) ||
      description.includes(term) ||
      type.includes(term)
    );
  });
}


  onSearch() {
    this.applyFilters();
  }

  addNewPromotion() {
    this.showAddForm = true;
    this.editingPromotion = null;
    this.resetForm();
  }

  editPromotion(promotion: Promotion) {
    this.showAddForm = true;
    this.editingPromotion = promotion;
    this.newPromotion = { ...promotion };
    // Convert arrays to strings for form
    this.validDaysString = promotion.validDays ? promotion.validDays.join(', ') : '';
    this.validHoursStart = promotion.validHours?.start || '12';
    this.validHoursEnd = promotion.validHours?.end || '22';
  }

  async savePromotion() {
    try {
      // Convert strings to arrays
      const validDays = this.validDaysString ? this.validDaysString.split(',').map(day => day.trim()).filter(day => day) : [];

      const promotionData = {
        ...this.newPromotion,
        validDays: validDays
      };

      if (this.editingPromotion) {
        // Update existing promotion
        console.log('Updating promotion:', promotionData);
        await this.promotionsService.updatePromotion(this.editingPromotion.id, promotionData);
        this.cancelEdit();
      } else {
        // Add new promotion
        const promotionToAdd: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'> = {
          active: this.newPromotion.active || true,
          appliesTo: this.newPromotion.appliesTo || {},
          description: this.newPromotion.description || '',
          discountPercentage: this.newPromotion.discountPercentage || 0,
          image: this.newPromotion.image || '',
          restaurantId: this.newPromotion.restaurantId || '001',
          title: this.newPromotion.title || '',
          type: this.newPromotion.type || 'porcentaje',
          validDays: validDays,
          validHours: { start: this.validHoursStart, end: this.validHoursEnd }
        };
        console.log('Adding promotion:', promotionToAdd);
        await this.promotionsService.createPromotion(promotionToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving promotion:', error);
      alert('Error al guardar la promoción. Por favor, inténtalo de nuevo.');
    }
  }

  deletePromotion(promotion: Promotion) {
    if (confirm(`¿Estás seguro de que quieres eliminar la promoción "${promotion.title}"?`)) {
      this.promotionsService.deletePromotion(promotion.id).then(() => {
        console.log('Promotion deleted');
      });
    }
  }

  togglePromotionStatus(promotion: Promotion) {
    this.promotionsService.togglePromotionStatus(promotion.id).then(() => {
      console.log('Promotion status toggled');
    });
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingPromotion = null;
    this.resetForm();
  }

  private resetForm() {
    this.newPromotion = {
      title: '',
      description: '',
      discountPercentage: 5,
      type: 'porcentaje',
      active: true,
      appliesTo: {},
      validDays: [],
      validHours: { start: '12', end: '22' },
      image: '',
      restaurantId: '001'
    };
    this.validDaysString = '';
    this.validHoursStart = '12';
    this.validHoursEnd = '22';
  }
}