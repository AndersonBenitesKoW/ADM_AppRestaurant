import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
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
  searchTerm: string = '';
  searchTerm$ = new BehaviorSubject<string>('');
  filteredCustomers$: Observable<Customer[]>;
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

  constructor(private customerService: CustomerService) {
    this.customers$ = this.customerService.getCustomers();
    this.filteredCustomers$ = combineLatest([this.customers$, this.searchTerm$]).pipe(
      map(([customers, term]) =>
        customers.filter(customer => {
          const name = customer.name?.toLowerCase() || '';
          const email = customer.email?.toLowerCase() || '';
          const phone = customer.phone?.toLowerCase() || '';
          return name.includes(term.toLowerCase()) ||
                 email.includes(term.toLowerCase()) ||
                 phone.includes(term.toLowerCase());
        })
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