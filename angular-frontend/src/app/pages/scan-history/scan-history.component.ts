import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ScanService } from '../../core/services/scan.service';
import { TimeAgoPipe, FormatDatePipe } from '../../shared/pipes/date.pipes';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonSearchbar, IonSegment, IonSegmentButton,
  IonList, IonItem, IonThumbnail, IonLabel, IonSkeletonText, IonBadge, IonButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-scan-history',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, TimeAgoPipe, FormatDatePipe, PaginationComponent,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonSearchbar, IonSegment, IonSegmentButton,
    IonList, IonItem, IonThumbnail, IonLabel, IonSkeletonText, IonBadge, IonButton
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>Scan History</ion-title>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-searchbar [(ngModel)]="searchQuery" (ionInput)="applyFilters()" placeholder="Search by plant name…"></ion-searchbar>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-segment [(ngModel)]="filter" (ionChange)="setFilter($event.detail.value)">
            <ion-segment-button value="all"><ion-label>All</ion-label></ion-segment-button>
            <ion-segment-button value="healthy"><ion-label>Healthy</ion-label></ion-segment-button>
            <ion-segment-button value="diseased"><ion-label>Diseased</ion-label></ion-segment-button>
          </ion-segment>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div *ngIf="loading" class="skeleton-list">
          <ion-item *ngFor="let i of [1,2,3]">
            <ion-thumbnail slot="start"><ion-skeleton-text [animated]="true"></ion-skeleton-text></ion-thumbnail>
            <ion-label>
              <h3><ion-skeleton-text [animated]="true" style="width: 50%"></ion-skeleton-text></h3>
              <p><ion-skeleton-text [animated]="true" style="width: 80%"></ion-skeleton-text></p>
            </ion-label>
          </ion-item>
        </div>

        <div *ngIf="!loading && paginatedScans.length === 0" class="empty-state" style="text-align:center;padding:40px;">
          <div style="font-size:4rem;">📭</div>
          <h3>No scans found</h3>
          <p>Try adjusting your search or filters.</p>
          <ion-button routerLink="/scan">New Scan</ion-button>
        </div>

        <ion-list *ngIf="!loading && paginatedScans.length > 0">
          <ion-item *ngFor="let scan of paginatedScans" [routerLink]="['/scan-detail', scan.id]" detail="true">
            <ion-thumbnail slot="start"><img [src]="scan.image_url" alt="plant" /></ion-thumbnail>
            <ion-label>
              <h2>{{ scan.result?.identified_plant_name || 'Unknown Plant' }}</h2>
              <p>{{ scan.created_at | formatDate }} · {{ scan.city || 'Unknown Location' }}</p>
              <p>{{ scan.created_at | timeAgo }}</p>
            </ion-label>
            <ion-badge slot="end" [color]="scan.result?.is_healthy ? 'success' : 'danger'">
              {{ scan.result?.is_healthy ? 'Healthy' : 'Diseased' }}
            </ion-badge>
          </ion-item>
        </ion-list>

        <app-pagination [currentPage]="currentPage" [totalItems]="filteredScans.length" [pageSize]="pageSize" (pageChanged)="onPageChange($event)"></app-pagination>
      </ion-content>
    </div>
  `
})
export class ScanHistoryComponent implements OnInit {
  allScans: any[] = [];
  filteredScans: any[] = [];
  paginatedScans: any[] = [];
  loading = true;
  searchQuery = '';
  filter: any = 'all';
  currentPage = 1;
  pageSize = 10;

  constructor(private scanService: ScanService) {}
  ngOnInit() { this.loadScans(); }

  loadScans() {
    this.scanService.getHistory(1, 100).subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.allScans = Array.isArray(data) ? data : (data.scans || []);
        this.applyFilters();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  setFilter(filter: any) { this.filter = filter; this.currentPage = 1; this.applyFilters(); }

  applyFilters() {
    this.filteredScans = this.allScans.filter(scan => {
      const nameMatch = (scan.result?.identified_plant_name || scan.plant_name || '').toLowerCase().includes(this.searchQuery.toLowerCase());
      let filterMatch = true;
      if (this.filter === 'healthy') filterMatch = scan.is_healthy === true || scan.result?.is_healthy === true;
      else if (this.filter === 'diseased') filterMatch = scan.is_healthy === false || scan.result?.is_healthy === false;
      return nameMatch && filterMatch;
    });
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedScans = this.filteredScans.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) { this.currentPage = page; this.updatePagination(); }
}
