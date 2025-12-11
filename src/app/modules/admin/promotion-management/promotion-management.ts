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
    discountPercentage: 0,
    type: 'percentage',
    active: true,
    startDate: new Date(),
    endDate: new Date()
  };

  constructor(private promotionsService: PromotionsService) {}

  ngOnInit() {
    this.promotions$ = this.promotionsService.getPromotions();
    this.promotions$.subscribe(promotions => {
      this.promotions = promotions;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredPromotions = this.promotions.filter(promotion => {
      const matchesSearch = promotion.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            promotion.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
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
  }

  savePromotion() {
    if (this.editingPromotion) {
      // Update existing promotion
      console.log('Updating promotion:', this.newPromotion);
      this.promotionsService.updatePromotion(this.editingPromotion.id, this.newPromotion).then(() => {
        this.cancelEdit();
      });
    } else {
      // Add new promotion
      const promotionToAdd: Promotion = {
        ...this.newPromotion,
        id: Date.now().toString(),
        restaurantId: 'default', // TODO: Get from context
        validDays: [],
        validHours: { start: '00:00', end: '23:59' },
        appliesTo: { type: 'all', ids: [] },
        image: '',
        createdAt: new Date(),
        updatedAt: new Date()
      } as Promotion;
      console.log('Adding promotion:', promotionToAdd);
      this.promotionsService.createPromotion(promotionToAdd).then(() => {
        this.cancelEdit();
      });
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
      discountPercentage: 0,
      type: 'percentage',
      active: true,
      startDate: new Date(),
      endDate: new Date()
    };
  }
}