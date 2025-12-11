import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { CustomerService } from '../../../services/customer';
import { Customer } from '../../../models/customer';

@Component({
  selector: 'app-customer-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-management.html',
  styleUrl: './customer-management.css',
})
export class CustomerManagement implements OnInit {
  customers$: Observable<Customer[]> = new Observable<Customer[]>();
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  searchTerm: string = '';
  showAddForm: boolean = false;
  editingCustomer: Customer | null = null;

  // Form data
  newCustomer: Partial<Customer> = {
    name: '',
    email: '',
    phone: ''
  };

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.customers$ = this.customerService.getCustomers();
    this.customers$.subscribe(customers => {
      this.customers = customers;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredCustomers = this.customers.filter(customer => {
      const matchesSearch = customer.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            customer.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                            customer.phone.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearch() {
    this.applyFilters();
  }

  addNewCustomer() {
    this.showAddForm = true;
    this.editingCustomer = null;
    this.resetForm();
  }

  editCustomer(customer: Customer) {
    this.showAddForm = true;
    this.editingCustomer = customer;
    this.newCustomer = { ...customer };
  }

  saveCustomer() {
    if (this.editingCustomer) {
      // Update existing customer
      console.log('Updating customer:', this.newCustomer);
      this.customerService.updateCustomer(this.editingCustomer.id, this.newCustomer).then(() => {
        this.cancelEdit();
      });
    } else {
      // Add new customer
      this.customerService.registerCustomer(this.newCustomer.name!, this.newCustomer.email!, this.newCustomer.phone).then(result => {
        if (result.success) {
          console.log('Customer added');
          this.cancelEdit();
        } else {
          alert(result.message);
        }
      });
    }
  }

  deleteCustomer(customer: Customer) {
    if (confirm(`¿Estás seguro de que quieres eliminar al cliente "${customer.name}"?`)) {
      this.customerService.deleteCustomer(customer.id).then(() => {
        console.log('Customer deleted');
      });
    }
  }

  cancelEdit() {
    this.showAddForm = false;
    this.editingCustomer = null;
    this.resetForm();
  }

  private resetForm() {
    this.newCustomer = {
      name: '',
      email: '',
      phone: ''
    };
  }
}