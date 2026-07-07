import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScanService } from '../../core/services/scan.service';
import { MyPlantsService } from '../../core/services/my-plants.service';
import { TimeAgoPipe } from '../../shared/pipes/date.pipes';
import { AuthService } from '../../core/services/auth.service';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton, IonSkeletonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule, TimeAgoPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton, IonSkeletonText
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-menu-button></ion-menu-button>
          </ion-buttons>
          <ion-title>Dashboard</ion-title>
          <ion-buttons slot="end">
             <ion-button routerLink="/scan">🔬 Scan</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div class="page-header">
          <div class="page-header-left">
            <h1>{{ welcomeMessage }}! 🌱</h1>
            <p>Here's what's happening with your plants today.</p>
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid">
          <div class="stat-card" *ngFor="let stat of stats">
            <div class="stat-icon">{{ stat.icon }}</div>
            <div class="stat-info">
              <div class="stat-label">{{ stat.label }}</div>
              <div class="stat-value">{{ stat.value }}</div>
            </div>
          </div>
          <div class="stat-card" style="height:88px" *ngIf="loadingStats">
             <ion-skeleton-text [animated]="true" style="width: 100%; height: 100%;"></ion-skeleton-text>
          </div>
        </div>

        <!-- Main Grid -->
        <div class="grid-2">
          <!-- Recent Scans -->
          <div class="section-container">
            <div class="section-header">
              <h2 class="section-title">Recent Scans</h2>
              <a routerLink="/scan-history" class="link-sm">View all →</a>
            </div>
            <div class="list-container">
              <div *ngIf="loadingScans" style="margin-bottom:10px">
                <ion-skeleton-text [animated]="true" style="height:72px;border-radius:12px;"></ion-skeleton-text>
              </div>
              <a *ngFor="let scan of recentScans" [routerLink]="['/scan-detail', scan.id]" class="list-item">
                <img [src]="scan.image_url" alt="plant" class="list-item-img" />
                <div class="list-item-info">
                  <div class="list-item-title">{{ scan.result?.identified_plant_name || 'Unknown Plant' }}</div>
                  <div class="list-item-sub">{{ scan.created_at | timeAgo }} · {{ scan.city || 'Unknown Location' }}</div>
                </div>
                <div class="list-item-action">
                   <span class="badge" [class.badge-success]="scan.result?.is_healthy" [class.badge-error]="!scan.result?.is_healthy">
                    {{ scan.result?.is_healthy ? 'Healthy' : 'Diseased' }}
                   </span>
                </div>
              </a>
              <div *ngIf="!loadingScans && recentScans.length === 0" class="empty-state">
                <p>No recent scans found.</p>
              </div>
            </div>
          </div>

          <!-- My Plants -->
          <div class="section-container">
            <div class="section-header">
              <h2 class="section-title">My Plants</h2>
              <a routerLink="/my-plants" class="link-sm">View all →</a>
            </div>
            <div class="list-container">
               <div *ngIf="loadingPlants" style="margin-bottom:10px">
                 <ion-skeleton-text [animated]="true" style="height:72px;border-radius:12px;"></ion-skeleton-text>
               </div>
               <a *ngFor="let plant of myPlants" [routerLink]="['/my-plants']" class="list-item">
                <div class="list-item-icon">🪴</div>
                <div class="list-item-info">
                  <div class="list-item-title">{{ plant.plant_name }}</div>
                  <div class="list-item-sub">Added {{ plant.created_at | timeAgo }}</div>
                </div>
                <div class="list-item-action">→</div>
              </a>
              <div *ngIf="!loadingPlants && myPlants.length === 0" class="empty-state">
                <p>You haven't added any plants yet.</p>
              </div>
            </div>
          </div>
        </div>
      </ion-content>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  welcomeMessage = 'Good morning';
  stats: any[] = [];
  recentScans: any[] = [];
  myPlants: any[] = [];
  loadingStats = true;
  loadingScans = true;
  loadingPlants = true;

  constructor(
    private scanService: ScanService,
    private myPlantsService: MyPlantsService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.setWelcomeMessage();
    this.loadStats();
    this.loadRecentScans();
    this.loadMyPlants();
  }

  setWelcomeMessage() {
    const hour = new Date().getHours();
    const user = this.authService.currentUserValue;
    const name = user?.full_name?.split(' ')[0] || '';
    if (hour < 12) this.welcomeMessage = `Good morning, ${name}`;
    else if (hour < 17) this.welcomeMessage = `Good afternoon, ${name}`;
    else this.welcomeMessage = `Good evening, ${name}`;
  }

  loadStats() {
    this.scanService.getStats().subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.stats = [
          { label: 'Total Scans', value: data.total_scans || 0, icon: '🔬' },
          { label: 'My Plants', value: data.total_user_plants || 0, icon: '🪴' },
          { label: 'Health Issues', value: data.diseased_scans || 0, icon: '⚠️' },
          { label: 'Notifications', value: 0, icon: '🔔' }
        ];
        this.loadingStats = false;
      },
      error: () => {
        this.stats = [
          { label: 'Total Scans', value: 0, icon: '🔬' },
          { label: 'My Plants', value: 0, icon: '🪴' },
          { label: 'Health Issues', value: 0, icon: '⚠️' },
          { label: 'Notifications', value: 0, icon: '🔔' }
        ];
        this.loadingStats = false;
      }
    });
  }

  loadRecentScans() {
    this.scanService.getHistory(5).subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.recentScans = Array.isArray(data) ? data : (data.items || []);
        this.loadingScans = false;
      },
      error: () => this.loadingScans = false
    });
  }

  loadMyPlants() {
    this.myPlantsService.getAll().subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.myPlants = (Array.isArray(data) ? data : (data.items || [])).slice(0, 5);
        this.loadingPlants = false;
      },
      error: () => this.loadingPlants = false
    });
  }
}
