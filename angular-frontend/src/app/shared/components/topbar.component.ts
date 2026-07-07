import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <button class="menu-toggle" (click)="toggleSidebar()">☰</button>
      <div class="search-bar">
        <input type="text" placeholder="Search plants, diseases..." />
      </div>
      <div class="topbar-actions">
        <button class="icon-btn">🔔</button>
        <div class="user-profile" (click)="toggleDropdown()">
          <img [src]="user?.avatar_url || 'https://ui-avatars.com/api/?name=' + user?.full_name" alt="avatar" />
          <span>{{ user?.full_name }}</span>
          
          <div class="profile-dropdown" [class.show]="showDropdown">
            <a (click)="goToProfile()">My Profile</a>
            <a (click)="logout()">Logout</a>
          </div>
        </div>
      </div>
    </header>
  `
})
export class TopbarComponent {
  @Output() menuToggled = new EventEmitter<void>();
  showDropdown = false;

  get user() {
    return this.authService.currentUserValue;
  }

  constructor(private authService: AuthService, private router: Router) {}

  toggleSidebar() {
    this.menuToggled.emit();
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
