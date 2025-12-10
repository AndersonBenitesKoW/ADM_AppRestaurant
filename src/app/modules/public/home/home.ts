import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit(): void {
    // Initialize animations on scroll
    this.initScrollAnimations();

    // Initialize carousel auto-play
    this.initCarousel();

    // Show welcome notification
    this.showWelcomeToast();
  }

  onViewMenu() {
    this.router.navigate(['/menu']);
  }

  onReserveTable() {
    this.router.navigate(['/reservations']);
  }

  onAddToCart(dishName: string) {
    // TODO: Implement cart functionality
    console.log(`Adding ${dishName} to cart`);
    // For now, just show a toast or alert
    this.showToast(`${dishName} agregado al carrito`, 'success');
  }

  private initScrollAnimations(): void {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in-up');
        }
      });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.feature-card, .dish-card, .testimonial-card');
    animatedElements.forEach(el => observer.observe(el));
  }

  private initCarousel(): void {
    // Auto-play carousel every 5 seconds
    const carousel = document.getElementById('promotionsCarousel');
    if (carousel) {
      setInterval(() => {
        const bsCarousel = new (window as any).bootstrap.Carousel(carousel);
        bsCarousel.next();
      }, 5000);
    }
  }

  private showWelcomeToast(): void {
    // Show welcome toast after 2 seconds
    setTimeout(() => {
      this.showToast('¡Bienvenido a Sabores del Perú!', 'Disfruta de nuestros deliciosos platos tradicionales.', 'success');
    }, 2000);
  }

  private showToast(title: string, message: string, type: 'success' | 'warning' | 'error' = 'success'): void {
    const toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) return;

    const toastId = 'toast-' + Date.now();
    const toastHTML = `
      <div id="${toastId}" class="toast toast-custom ${type}" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="toast-header">
          <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'times-circle'} me-2"></i>
          <strong class="me-auto">${title}</strong>
          <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body">
          ${message}
        </div>
      </div>
    `;

    toastContainer.insertAdjacentHTML('beforeend', toastHTML);

    const toastElement = document.getElementById(toastId);
    if (toastElement) {
      const bsToast = new (window as any).bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 5000
      });
      bsToast.show();

      // Remove toast from DOM after hiding
      toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
      });
    }
  }
}