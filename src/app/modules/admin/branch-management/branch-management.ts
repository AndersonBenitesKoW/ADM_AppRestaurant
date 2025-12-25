import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { BranchService } from '../../../services/branch';
import { RestaurantService } from '../../../services/restaurant';
import { Branch } from '../../../models/branch';
import { Restaurant } from '../../../models/restaurant';

@Component({
  selector: 'app-branch-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './branch-management.html',
  styleUrl: './branch-management.css',
})
export class BranchManagement implements OnInit {
  branches$: Observable<Branch[]> = new Observable<Branch[]>();
  restaurants$: Observable<Restaurant[]> = new Observable<Restaurant[]>();
  searchTerm: string = '';
  searchTerm$ = new BehaviorSubject<string>('');
  filteredBranches$: Observable<Branch[]>;
  showAddForm: boolean = false;
  editingBranch: Branch | null = null;
  private currentBranches: Branch[] = [];

  // Form data
  newBranch: Partial<Branch> = {
    branchId: '',
    restaurantId: '',
    name: '',
    address: '',
    phone: '',
    openingHours: {
      lunes: { open: '12:00', close: '22:00' },
      martes: { open: '12:00', close: '22:00' },
      miercoles: { open: '12:00', close: '22:00' },
      jueves: { open: '12:00', close: '22:00' },
      viernes: { open: '12:00', close: '22:00' },
      sabado: { open: '12:00', close: '22:00' },
      domingo: { open: '12:00', close: '22:00' }
    },
    status: 'open'
  };

  constructor(private branchService: BranchService, private restaurantService: RestaurantService) {
    this.branches$ = this.branchService.getBranches();
    this.restaurants$ = this.restaurantService.getRestaurants();
    this.filteredBranches$ = combineLatest([this.branches$, this.searchTerm$]).pipe(
      map(([branches, term]) =>
        branches.filter(branch =>
          branch.name.toLowerCase().includes(term.toLowerCase()) ||
          branch.address.toLowerCase().includes(term.toLowerCase()) ||
          branch.phone.toLowerCase().includes(term.toLowerCase())
        )
      )
    );
  }

  ngOnInit() {
    // Subscribe to keep currentBranches updated
    this.branches$.subscribe(branches => {
      this.currentBranches = branches;
    });
  }


  onSearch() {
    // Emit the current search term to trigger filtering
    this.searchTerm$.next(this.searchTerm);
  }

  addNewBranch() {
    this.showAddForm = true;
    this.editingBranch = null;
    this.resetForm();
  }

  editBranch(branch: Branch) {
    this.showAddForm = true;
    this.editingBranch = branch;
    this.newBranch = {
      ...branch,
      openingHours: { ...branch.openingHours } // Deep copy to avoid reference issues
    };
  }

  async saveBranch() {
    try {
      if (this.editingBranch) {
        // Update existing branch
        console.log('Updating branch:', this.newBranch);
        await this.branchService.updateBranch(this.editingBranch.id, this.newBranch);
        this.cancelEdit();
      } else {
        // Add new branch
        const branchToAdd: Omit<Branch, 'id' | 'createdAt' | 'updatedAt'> = {
          branchId: this.newBranch.branchId || '',
          restaurantId: this.newBranch.restaurantId || '',
          name: this.newBranch.name || '',
          address: this.newBranch.address || '',
          phone: this.newBranch.phone || '',
          openingHours: this.newBranch.openingHours || {},
          status: this.newBranch.status || 'open'
        };
        console.log('Adding branch:', branchToAdd);
        await this.branchService.createBranch(branchToAdd);
        this.cancelEdit();
      }
    } catch (error) {
      console.error('Error saving branch:', error);
      alert('Error al guardar la sucursal. Por favor, inténtalo de nuevo.');
    }
  }

  async deleteBranch(branch: Branch) {
    if (confirm(`¿Estás seguro de que quieres eliminar la sucursal "${branch.name}"?`)) {
      try {
        await this.branchService.deleteBranch(branch.id);
        console.log('Branch deleted');
      } catch (error) {
        console.error('Error deleting branch:', error);
        alert('Error al eliminar la sucursal. Por favor, inténtalo de nuevo.');
      }
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingBranch = null;
    this.resetForm();
  }

  private resetForm() {
    this.newBranch = {
      branchId: '',
      restaurantId: '',
      name: '',
      address: '',
      phone: '',
      openingHours: {
        lunes: { open: '12:00', close: '22:00' },
        martes: { open: '12:00', close: '22:00' },
        miercoles: { open: '12:00', close: '22:00' },
        jueves: { open: '12:00', close: '22:00' },
        viernes: { open: '12:00', close: '22:00' },
        sabado: { open: '12:00', close: '22:00' },
        domingo: { open: '12:00', close: '22:00' }
      },
      status: 'open'
    };
  }

  updateOpeningHour(day: string, type: 'open' | 'close', value: string) {
    if (!this.newBranch.openingHours) {
      this.newBranch.openingHours = {};
    }
    if (!this.newBranch.openingHours[day]) {
      this.newBranch.openingHours[day] = { open: '12:00', close: '22:00' };
    }
    this.newBranch.openingHours[day][type] = value;
  }

  onRestaurantChange(restaurantId: string) {
    if (!restaurantId) {
      this.newBranch.branchId = '';
      return;
    }

    // Get current branches
    const branchesForRestaurant = this.currentBranches.filter((branch: Branch) => branch.restaurantId === restaurantId);

    // Extract numbers from branchIds that start with "SUCC"
    const numbers = branchesForRestaurant
      .map((branch: Branch) => branch.branchId)
      .filter((id: string) => id.startsWith('SUCC'))
      .map((id: string) => parseInt(id.substring(4), 10))
      .filter((num: number) => !isNaN(num));

    const maxNumber = numbers.length > 0 ? Math.max(...numbers) : 0;
    const nextNumber = maxNumber + 1;

    // Format as SUCCXXX (3 digits)
    this.newBranch.branchId = `SUCC${nextNumber.toString().padStart(3, '0')}`;
  }
}