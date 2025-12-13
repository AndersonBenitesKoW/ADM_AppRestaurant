import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { MenuService } from '../../../services/menu';
import { MenuItem } from '../../../models/menu-item';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  menuItems$: Observable<MenuItem[]> = new Observable<MenuItem[]>();
  filteredDishes: MenuItem[] = [];
  searchTerm: string = '';

  constructor(private router: Router, private menuService: MenuService) { }

  ngOnInit(): void {
    console.log('HomeComponent initialized');

    // Load menu items from Firebase (like menu component)
    this.menuItems$ = this.menuService.getMenuItems();
    this.menuItems$.subscribe(items => {
      // Show first 3 items as "featured dishes"
      this.filteredDishes = items.slice(0, 3);
      console.log('Featured dishes loaded:', this.filteredDishes);
    });

    // Initialize animations on scroll
    this.initScrollAnimations();

    // Initialize carousel auto-play
    this.initCarousel();

    // Initialize counter animations
    this.initCounters();

    // Show welcome notification
    this.showWelcomeToast();

    // Initialize tooltips
    this.initTooltips();
  }

  onViewMenu(): void {
    this.router.navigate(['/menu']);
  }

  onReserveTable(): void {
    this.router.navigate(['/reservations']);
  }

  onSearch(): void {
    // Simple search for featured dishes
    if (this.searchTerm.trim()) {
      this.menuItems$.subscribe(items => {
        this.filteredDishes = items
          .filter(item =>
            item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            item.description.toLowerCase().includes(this.searchTerm.toLowerCase())
          )
          .slice(0, 3);
      });
    } else {
      this.menuItems$.subscribe(items => {
        this.filteredDishes = items.slice(0, 3);
      });
    }
  }

  onAddToCart(dish: MenuItem): void {
    console.log('Adding to cart:', dish.name);
    // TODO: Implement cart functionality
  }

  trackByDish(index: number, dish: MenuItem): string {
    return dish.id;
  }

  private initScrollAnimations(): void {
    // Scroll animations implementation
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate__animated', 'animate__fadeInUp');
        }
      });
    }, observerOptions);

    // Observe elements
    setTimeout(() => {
      const animatedElements = document.querySelectorAll('.feature-card-modern, .stat-item, .testimonial-card');
      animatedElements.forEach(el => observer.observe(el));
    }, 100);
  }

  private initCarousel(): void {
    // Carousel auto-play
    setTimeout(() => {
      const carousel = document.getElementById('promotionsCarousel');
      if (carousel) {
        // Auto-play every 5 seconds
        setInterval(() => {
          const activeItem = carousel.querySelector('.carousel-item.active');
          const nextItem = activeItem?.nextElementSibling || carousel.querySelector('.carousel-item:first-child');
          if (nextItem && nextItem.classList.contains('carousel-item')) {
            (nextItem as HTMLElement).classList.add('active');
            activeItem?.classList.remove('active');
          }
        }, 5000);
      }
    }, 1000);
  }

  private initCounters(): void {
    // Counter animations
    const counters = document.querySelectorAll('.counter-number');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target') || '0');
      let current = 0;
      const increment = target / 100;

      const updateCounter = () => {
        current += increment;
        if (current < target) {
          (counter as HTMLElement).textContent = Math.floor(current).toString();
          requestAnimationFrame(updateCounter);
        } else {
          (counter as HTMLElement).textContent = target.toString();
        }
      };

      // Start animation when element is visible
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            updateCounter();
            observer.unobserve(entry.target);
          }
        });
      });

      observer.observe(counter);
    });
  }

  private showWelcomeToast(): void {
    // Welcome toast
    setTimeout(() => {
      console.log('Welcome to Sabores del Perú!');
    }, 1000);
  }

  private initTooltips(): void {
    // Initialize Bootstrap tooltips
    setTimeout(() => {
      const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
      tooltipTriggerList.map((tooltipTriggerEl) => {
        return new (window as any).bootstrap.Tooltip(tooltipTriggerEl);
      });
    }, 1000);
  }
}