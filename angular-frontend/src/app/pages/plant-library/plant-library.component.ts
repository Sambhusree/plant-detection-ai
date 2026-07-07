import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlantService } from '../../core/services/plant.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton, IonSkeletonText, 
  IonCard, IonCardContent, IonBadge, IonSearchbar, 
  IonModal, IonLabel, IonSegment, IonSegmentButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-plant-library',
  standalone: true,
  imports: [
    CommonModule, FormsModule, PaginationComponent,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton, IonSkeletonText, 
    IonCard, IonCardContent, IonBadge, IonSearchbar, 
    IonModal, IonLabel, IonSegment, IonSegmentButton
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>Plant Library</ion-title>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-searchbar [(ngModel)]="searchQuery" (ionInput)="onSearchChange()" placeholder="Search by name…"></ion-searchbar>
        </ion-toolbar>
        <ion-toolbar color="primary">
          <ion-segment [(ngModel)]="activeCategory" (ionChange)="setCategory($event.detail.value)">
            <ion-segment-button value=""><ion-label>All</ion-label></ion-segment-button>
            <ion-segment-button value="flowering"><ion-label>🌸 Flowering</ion-label></ion-segment-button>
            <ion-segment-button value="succulent"><ion-label>🌵 Succulent</ion-label></ion-segment-button>
          </ion-segment>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div class="grid-auto" *ngIf="loading">
          <ion-card *ngFor="let i of [1,2,3,4,5,6]" style="height:220px;">
            <ion-skeleton-text [animated]="true" style="width:100%;height:100%;"></ion-skeleton-text>
          </ion-card>
        </div>

        <div *ngIf="!loading && plants.length === 0" class="empty-state" style="text-align:center;padding:40px;">
          <div style="font-size:4rem;">🔍</div>
          <h3>No plants found</h3>
          <p>Try searching for something else.</p>
        </div>

        <div class="grid-auto">
          <ion-card *ngFor="let plant of plants" class="ion-no-margin" (click)="openDetail(plant)" style="cursor:pointer;">
            <div style="position:relative;height:140px;background:#1a1a1a;">
              <img [src]="plant.image_url || 'assets/img/plant-placeholder.png'" alt="plant" style="width:100%;height:100%;object-fit:cover;" />
              <ion-badge color="secondary" style="position:absolute;top:8px;right:8px;">{{ plant.category | titlecase }}</ion-badge>
            </div>
            <ion-card-content>
              <h3 style="margin:0;font-weight:bold;">{{ plant.name }}</h3>
              <p class="text-sm" style="font-style:italic;">{{ plant.scientific_name }}</p>
            </ion-card-content>
          </ion-card>
        </div>

        <app-pagination [currentPage]="currentPage" [totalItems]="totalItems" [pageSize]="pageSize" (pageChanged)="onPageChange($event)"></app-pagination>

        <ion-modal [isOpen]="!!selectedPlant" (didDismiss)="selectedPlant = null">
          <ng-template>
            <ion-header>
              <ion-toolbar>
                <ion-title>{{ selectedPlant?.name }}</ion-title>
                <ion-buttons slot="end"><ion-button (click)="selectedPlant = null">Close</ion-button></ion-buttons>
              </ion-toolbar>
            </ion-header>
            <ion-content class="ion-padding">
              <div *ngIf="selectedPlant">
                <img [src]="selectedPlant.image_url" alt="plant" style="width:100%;border-radius:12px;margin-bottom:16px;" />
                <h2 style="font-weight:bold;">Species Information</h2>
                <p class="text-muted">{{ selectedPlant.description }}</p>
                <div class="grid-2 mt-4">
                  <div><strong>Sunlight:</strong><br/>{{ selectedPlant.sunlight }}</div>
                  <div><strong>Watering:</strong><br/>{{ selectedPlant.watering }}</div>
                </div>
              </div>
            </ion-content>
          </ng-template>
        </ion-modal>
      </ion-content>
    </div>
  `
})
export class PlantLibraryComponent implements OnInit {
  plants: any[] = [];
  loading = true;
  searchQuery = '';
  activeCategory: any = '';
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  selectedPlant: any = null;
  private searchSubject = new Subject<string>();

  constructor(private plantService: PlantService) {
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()).subscribe(() => {
      this.currentPage = 1;
      this.loadPlants();
    });
  }

  ngOnInit() { this.loadPlants(); }

  loadPlants() {
    this.loading = true;
    const offset = (this.currentPage - 1) * this.pageSize;
    this.plantService.getAll(this.pageSize, offset, this.searchQuery).subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.plants = data.items || data;
        this.totalItems = data.total || this.plants.length;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSearchChange() { this.searchSubject.next(this.searchQuery); }
  setCategory(cat: any) { this.activeCategory = cat || ''; this.currentPage = 1; this.loadPlants(); }
  onPageChange(page: number) { this.currentPage = page; this.loadPlants(); }
  openDetail(plant: any) { this.selectedPlant = plant; }
}
