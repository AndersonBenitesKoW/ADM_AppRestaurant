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
    phone: '',
    totalOrders: 0,
    addresses: [],
    favoriteItems: []
  };

  // Helper properties for form
  favoriteItemsString: string = '';

  constructor(private customerService: CustomerService) {}

  ngOnInit() {
    this.loadCustomers();
  }

 loadCustomers() {
  this.customers$ = this.customerService.getCustomers();
  this.customers$.subscribe(customers => {
    this.customers = customers;
    this.filteredCustomers = customers; // Aseguramos que el array filtrado se llene de inmediato
    this.applyFilters();
  });
}


applyFilters() {
  const term = this.searchTerm.toLowerCase();

  this.filteredCustomers = this.customers.filter(customer => {
    const name = customer.name?.toLowerCase() || '';
    const email = customer.email?.toLowerCase() || '';
    const phone = customer.phone?.toLowerCase() || '';

    return (
      name.includes(term) ||
      email.includes(term) ||
      phone.includes(term)
    );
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
    // Convert arrays to strings for form
    this.favoriteItemsString = customer.favoriteItems ? customer.favoriteItems.join(', ') : '';
  }

  async saveCustomer() {
    try {
      // Convert strings to arrays
      const favoriteItems = this.favoriteItemsString ? this.favoriteItemsString.split(',').map(item => item.trim()).filter(item => item) : [];

      const customerData = {
        ...this.newCustomer,
        favoriteItems: favoriteItems
      };

      if (this.editingCustomer) {
        // Update existing customer
        console.log('Updating customer:', customerData);
        await this.customerService.updateCustomer(this.editingCustomer.id, customerData);
        this.cancelEdit();
      } else {
        // Add new customer
        const result = await this.customerService.registerCustomer(this.newCustomer.name!, this.newCustomer.email!, this.newCustomer.phone);
        if (result.success) {
          console.log('Customer added');
          this.cancelEdit();
        } else {
          alert(result.message);
        }
      }
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Error al guardar el cliente. Por favor, inténtalo de nuevo.');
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
      phone: '',
      totalOrders: 0,
      addresses: [],
      favoriteItems: []
    };
    this.favoriteItemsString = '';
  }
}