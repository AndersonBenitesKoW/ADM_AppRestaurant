import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { BranchService } from '../../../services/branch';
import { Branch } from '../../../models/branch';

@Component({
  selector: 'app-branch-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './branch-management.html',
  styleUrl: './branch-management.css',
})
export class BranchManagement implements OnInit {
  branches$: Observable<Branch[]> = new Observable<Branch[]>();
  searchTerm: string = '';
  searchTerm$ = new BehaviorSubject<string>('');
  filteredBranches$: Observable<Branch[]>;
  showAddForm: boolean = false;
  editingBranch: Branch | null = null;

  // Form data
  newBranch: Partial<Branch> = {
    branchId: '',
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

  constructor(private branchService: BranchService) {
    this.branches$ = this.branchService.getBranches();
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
    // No need to subscribe manually, using async pipe in template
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
          restaurantId: '001', // Según el ejemplo del usuario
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
}