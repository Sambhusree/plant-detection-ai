import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { FormatDatePipe } from '../../shared/pipes/date.pipes';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton,
  IonBadge, IonList, IonItem, 
  IonLabel, IonSegment, IonSegmentButton, IonSearchbar
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, FormsModule, FormatDatePipe, PaginationComponent,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton,
    IonBadge, IonList, IonItem, 
    IonLabel, IonSegment, IonSegmentButton, IonSearchbar
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="dark">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>Admin Panel 🛡️</ion-title>
          <ion-buttons slot="end"><ion-button (click)="logout()" color="danger">Exit</ion-button></ion-buttons>
        </ion-toolbar>
        <ion-toolbar color="dark">
          <ion-segment [(ngModel)]="activeTab">
            <ion-segment-button value="dashboard"><ion-label>Overview</ion-label></ion-segment-button>
            <ion-segment-button value="users"><ion-label>Users</ion-label></ion-segment-button>
          </ion-segment>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <!-- Stats -->
        <div *ngIf="activeTab === 'dashboard'">
          <div class="page-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
            <h1>Platform Overview</h1>
            <ion-button fill="outline" size="small" (click)="loadStats()">↻ Refresh</ion-button>
          </div>
          <div class="stats-grid">
            <div class="stat-card" *ngFor="let s of stats">
              <div class="stat-label">{{ s.label }}</div>
              <div class="stat-value">{{ s.value }}</div>
            </div>
          </div>
        </div>

        <!-- Users -->
        <div *ngIf="activeTab === 'users'">
          <div class="page-header" style="margin-bottom:16px;">
            <h1>User Management</h1>
          </div>
          <ion-searchbar [(ngModel)]="userSearch" (ionInput)="filterUsers()" placeholder="Search users..."></ion-searchbar>
          <ion-list>
            <ion-item *ngFor="let u of filteredUsers">
              <div slot="start" style="width:36px;height:36px;border-radius:50%;background:var(--ion-color-primary);color:white;display:flex;align-items:center;justify-content:center;font-weight:bold;">
                {{ u.full_name?.charAt(0) || 'U' }}
              </div>
              <ion-label>
                <h2>{{ u.full_name }}</h2>
                <p>{{ u.email }}</p>
                <p>{{ u.city || 'Unknown' }} · Joined {{ u.created_at | formatDate }}</p>
              </ion-label>
              <ion-badge slot="end" [color]="u.is_active ? 'success' : 'medium'">{{ u.is_active ? 'Active' : 'Inactive' }}</ion-badge>
              <ion-button slot="end" fill="clear" color="danger" (click)="deleteUser(u.id)">🗑️</ion-button>
            </ion-item>
          </ion-list>
          <app-pagination [currentPage]="currentPage" [totalItems]="totalUsers" [pageSize]="pageSize" (pageChanged)="onPageChange($event)"></app-pagination>
        </div>
      </ion-content>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  activeTab = 'dashboard';
  stats: any[] = [];
  allUsers: any[] = [];
  filteredUsers: any[] = [];
  userSearch = '';
  currentPage = 1;
  pageSize = 20;
  totalUsers = 0;

  constructor(private adminService: AdminService, private authService: AuthService, private router: Router) {}
  ngOnInit() { this.loadStats(); this.loadUsers(); }

  loadStats() {
    this.adminService.getDashboardStats().subscribe(data => {
      this.stats = [
        { label: 'Total Users', value: data.total_users || 0 },
        { label: 'Total Scans', value: data.total_scans || 0 },
        { label: 'Healthy Plants', value: data.healthy_scans || 0 },
        { label: 'Disease Alerts', value: data.diseased_scans || 0 }
      ];
    });
  }

  loadUsers() {
    this.adminService.getUsers(this.pageSize, (this.currentPage - 1) * this.pageSize).subscribe(data => {
      this.allUsers = data.items || data;
      this.totalUsers = data.total || this.allUsers.length;
      this.filterUsers();
    });
  }

  filterUsers() {
    this.filteredUsers = this.allUsers.filter(u =>
      u.full_name?.toLowerCase().includes(this.userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(this.userSearch.toLowerCase())
    );
  }

  onPageChange(page: number) { this.currentPage = page; this.loadUsers(); }

  deleteUser(id: string) {
    if (confirm('Permanently delete this user?')) {
      this.adminService.deleteUser(id).subscribe(() => this.loadUsers());
    }
  }

  logout() { this.authService.logout(); this.router.navigate(['/login']); }
}
