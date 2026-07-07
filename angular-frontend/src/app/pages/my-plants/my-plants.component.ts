import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MyPlantsService } from '../../core/services/my-plants.service';
import { TimeAgoPipe } from '../../shared/pipes/date.pipes';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton, IonSkeletonText, 
  IonCard, IonCardContent, IonBadge, IonFab, IonFabButton,
  IonModal, IonItem, IonLabel, IonInput, IonSelect, 
  IonSelectOption, IonTextarea, IonList, IonSearchbar, IonSegment, IonSegmentButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-my-plants',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, TimeAgoPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton, IonSkeletonText, 
    IonCard, IonCardContent, IonBadge, IonFab, IonFabButton,
    IonModal, IonItem, IonLabel, IonInput, IonSelect, 
    IonSelectOption, IonTextarea, IonList, IonSearchbar, IonSegment, IonSegmentButton
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>My Plants</ion-title>
          <ion-buttons slot="end"><ion-button (click)="showAddModal = true">Add</ion-button></ion-buttons>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-searchbar [(ngModel)]="searchQuery" (ionInput)="applyFilters()" placeholder="Search plants…"></ion-searchbar>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-segment [(ngModel)]="filter" (ionChange)="setFilter($event.detail.value)">
            <ion-segment-button value="all"><ion-label>All</ion-label></ion-segment-button>
            <ion-segment-button value="healthy"><ion-label>Healthy</ion-label></ion-segment-button>
            <ion-segment-button value="indoor"><ion-label>Indoor</ion-label></ion-segment-button>
            <ion-segment-button value="outdoor"><ion-label>Outdoor</ion-label></ion-segment-button>
          </ion-segment>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div class="grid-auto" *ngIf="loading">
          <ion-card *ngFor="let i of [1,2,3,4]" style="height:220px;">
            <ion-skeleton-text [animated]="true" style="width:100%;height:100%;"></ion-skeleton-text>
          </ion-card>
        </div>

        <div *ngIf="!loading && filteredPlants.length === 0" class="empty-state" style="text-align:center;padding:40px;">
          <div style="font-size:4rem;">🪴</div>
          <h3>No plants found</h3>
          <p>You haven't added any plants yet.</p>
          <ion-button (click)="showAddModal = true">Add Your First Plant</ion-button>
        </div>

        <div class="grid-auto">
          <ion-card *ngFor="let plant of filteredPlants" class="ion-no-margin">
            <div style="position:relative;height:160px;background:#1a1a1a;">
              <img [src]="plant.image_url || 'assets/img/plant-placeholder.png'" alt="plant" style="width:100%;height:100%;object-fit:cover;" />
              <ion-badge [color]="plant.health_status === 'healthy' ? 'success' : 'warning'" style="position:absolute;top:12px;right:12px;">
                {{ plant.health_status === 'healthy' ? 'Healthy' : 'Needs Care' }}
              </ion-badge>
            </div>
            <ion-card-content>
              <h2 style="font-weight:bold;margin:0;">{{ plant.plant_name }}</h2>
              <p>{{ plant.nickname || 'No nickname' }}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">
                <span class="text-muted text-xs">Added {{ plant.created_at | timeAgo }}</span>
                <ion-button fill="clear" color="danger" (click)="deletePlant(plant.id)">🗑️</ion-button>
              </div>
            </ion-card-content>
          </ion-card>
        </div>

        <ion-fab vertical="bottom" horizontal="end" slot="fixed">
          <ion-fab-button (click)="showAddModal = true">➕</ion-fab-button>
        </ion-fab>

        <ion-modal [isOpen]="showAddModal" (didDismiss)="showAddModal = false">
          <ng-template>
            <ion-header>
              <ion-toolbar>
                <ion-title>Add New Plant</ion-title>
                <ion-buttons slot="end"><ion-button (click)="showAddModal = false">Close</ion-button></ion-buttons>
              </ion-toolbar>
            </ion-header>
            <ion-content class="ion-padding">
              <ion-list>
                <ion-item>
                  <ion-label position="stacked">Plant Name *</ion-label>
                  <ion-input type="text" [(ngModel)]="newPlant.plant_name" placeholder="e.g. Rose"></ion-input>
                </ion-item>
                <ion-item>
                  <ion-label position="stacked">Nickname</ion-label>
                  <ion-input type="text" [(ngModel)]="newPlant.nickname" placeholder="My little rose"></ion-input>
                </ion-item>
                <ion-item>
                  <ion-label position="stacked">Location</ion-label>
                  <ion-select [(ngModel)]="newPlant.location" placeholder="Select…">
                    <ion-select-option value="indoor">Indoor</ion-select-option>
                    <ion-select-option value="outdoor">Outdoor</ion-select-option>
                  </ion-select>
                </ion-item>
                <ion-item>
                  <ion-label position="stacked">Notes</ion-label>
                  <ion-textarea [(ngModel)]="newPlant.notes" rows="3" placeholder="Care notes…"></ion-textarea>
                </ion-item>
              </ion-list>
              <div *ngIf="error" style="color:var(--ion-color-danger);margin:12px 16px;">{{ error }}</div>
              <ion-button expand="block" (click)="savePlant()" [disabled]="saving" style="margin:16px;">
                <span *ngIf="!saving">Save Plant</span>
                <span *ngIf="saving">⏳ Saving...</span>
              </ion-button>
            </ion-content>
          </ng-template>
        </ion-modal>
      </ion-content>
    </div>
  `
})
export class MyPlantsComponent implements OnInit {
  allPlants: any[] = [];
  filteredPlants: any[] = [];
  loading = true;
  saving = false;
  showAddModal = false;
  searchQuery = '';
  filter: any = 'all';
  error = '';
  newPlant = { plant_name: '', nickname: '', location: '', image_url: '', notes: '' };

  constructor(private myPlantsService: MyPlantsService) {}
  ngOnInit() { this.loadPlants(); }

  loadPlants() {
    this.myPlantsService.getAll().subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.allPlants = Array.isArray(data) ? data : (data.items || []);
        this.applyFilters();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  setFilter(filter: any) { this.filter = filter; this.applyFilters(); }

  applyFilters() {
    this.filteredPlants = this.allPlants.filter(p => {
      const nameMatch = (p.plant_name || '').toLowerCase().includes(this.searchQuery.toLowerCase());
      let filterMatch = true;
      if (this.filter === 'healthy') filterMatch = p.health_status === 'healthy';
      else if (this.filter === 'indoor') filterMatch = p.location === 'indoor';
      else if (this.filter === 'outdoor') filterMatch = p.location === 'outdoor';
      return nameMatch && filterMatch;
    });
  }

  savePlant() {
    if (!this.newPlant.plant_name) return;
    this.saving = true; this.error = '';
    this.myPlantsService.save(this.newPlant).subscribe({
      next: () => { this.loadPlants(); this.showAddModal = false; this.saving = false; this.newPlant = { plant_name: '', nickname: '', location: '', image_url: '', notes: '' }; },
      error: (err) => { this.error = err.error?.message || 'Failed to save plant.'; this.saving = false; }
    });
  }

  deletePlant(id: string) {
    if (!confirm('Delete this plant?')) return;
    this.myPlantsService.delete(id).subscribe({ next: () => this.loadPlants() });
  }
}
