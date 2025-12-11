import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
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
  branches: Branch[] = [];
  filteredBranches: Branch[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingBranch: Branch | null = null;

  // Form data
  newBranch: Partial<Branch> = {
    name: '',
    address: '',
    phone: '',
    status: 'active'
  };

  constructor(private branchService: BranchService) {}

  ngOnInit() {
    this.branches$ = this.branchService.getBranches();
    this.branches$.subscribe(branches => {
      this.branches = branches;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredBranches = this.branches.filter(branch => {
      const matchesSearch = branch.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            branch.address.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            branch.phone.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewBranch() {
    this.showAddForm = true;
    this.editingBranch = null;
    this.resetForm();
  }

  editBranch(branch: Branch) {
    this.showAddForm = true;
    this.editingBranch = branch;
    this.newBranch = { ...branch };
  }

  saveBranch() {
    if (this.editingBranch) {
      // Update existing branch
      console.log('Updating branch:', this.newBranch);
      this.branchService.updateBranch(this.editingBranch.id, this.newBranch).then(() => {
        this.cancelEdit();
      });
    } else {
      // Add new branch
      const branchToAdd: Branch = {
        ...this.newBranch,
        id: Date.now().toString(),
        restaurantId: 'default', // TODO: Get from context
        openingHours: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as Branch;
      console.log('Adding branch:', branchToAdd);
      this.branchService.createBranch(branchToAdd).then(() => {
        this.cancelEdit();
      });
    }
  }

  deleteBranch(branch: Branch) {
    if (confirm(`¿Estás seguro de que quieres eliminar la sucursal "${branch.name}"?`)) {
      this.branchService.deleteBranch(branch.id).then(() => {
        console.log('Branch deleted');
      });
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingBranch = null;
    this.resetForm();
  }

  private resetForm() {
    this.newBranch = {
      name: '',
      address: '',
      phone: '',
      status: 'active'
    };
  }
}