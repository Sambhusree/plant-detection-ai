import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScanService } from '../../core/services/scan.service';
import { MyPlantsService } from '../../core/services/my-plants.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton,
  IonSelect, IonSelectOption, IonCheckbox, IonLabel,
  IonItem, IonList, ToastController, IonSpinner
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-scan',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton,
    IonSelect, IonSelectOption, IonCheckbox, IonLabel,
    IonItem, IonList, IonSpinner
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start">
            <ion-menu-button></ion-menu-button>
          </ion-buttons>
          <ion-title>Scan a Plant</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div class="page-header">
          <div><p>Take a photo or upload to identify species and detect diseases.</p></div>
        </div>

        <!-- Upload area -->
        <div *ngIf="!scanResult" class="upload-container">
          <div class="scan-upload" 
               [class.drag-over]="isDragging"
               (dragover)="onDragOver($event)"
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)"
               (click)="takePhoto()">
            
            <div *ngIf="!previewUrl">
              <div class="scan-upload-icon">📸</div>
              <div class="scan-upload-title">Capture or Upload Photo</div>
              <div class="scan-upload-sub">Tap to open camera or browse files.</div>
              <ion-button (click)="$event.stopPropagation(); takePhoto()">Choose Photo</ion-button>
              
              <!-- Hidden fallback input for desktop/unsupported browsers -->
              <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" style="display: none;">
              <p class="text-xs mt-2 opacity-50" (click)="$event.stopPropagation(); fileInput.click()" style="cursor: pointer; text-decoration: underline;">
                Having trouble? Try standard upload
              </p>
            </div>

            <div *ngIf="previewUrl" class="preview-section">
              <img [src]="previewUrl" class="scan-preview" alt="Plant preview" />
              <p class="text-muted text-sm">{{ fileName }}</p>
              <ion-button fill="outline" (click)="$event.stopPropagation(); reset()">Change Photo</ion-button>
            </div>
          </div>

          <!-- Options -->
          <div class="card mt-4">
            <div class="section-title mb-4">Scan Options</div>
            <ion-list lines="none">
              <ion-item>
                <ion-label position="stacked">Link to My Plant</ion-label>
                <ion-select [(ngModel)]="userPlantId" placeholder="Select a plant">
                  <ion-select-option value="">None</ion-select-option>
                  <ion-select-option *ngFor="let p of userPlants" [value]="p.id">{{ p.plant_name }}</ion-select-option>
                </ion-select>
              </ion-item>
              <ion-item>
                <ion-label>Use My Location</ion-label>
                <ion-checkbox slot="start" [(ngModel)]="useLocation"></ion-checkbox>
              </ion-item>
            </ion-list>
          </div>

          <ion-button expand="block" class="mt-4" [disabled]="!selectedBase64 || analyzing" (click)="analyze()">
            <span *ngIf="!analyzing">🔬 Analyse Plant</span>
            <span *ngIf="analyzing"><ion-spinner name="crescent"></ion-spinner> Analysing...</span>
          </ion-button>
        </div>

        <!-- Results -->
        <div *ngIf="scanResult" class="result-section">
           <ion-button fill="outline" class="mb-4" (click)="reset()">← Scan New Plant</ion-button>
           
           <div class="result-hero">
              <img [src]="previewUrl" class="result-hero-img" alt="scanned plant" />
              <div class="result-hero-overlay">
                <div class="result-hero-info">
                  <h2>{{ scanResult.result?.identified_plant_name || 'Plant Identified' }}</h2>
                  <p>{{ scanResult.result?.identified_scientific_name || 'Scientific Name' }}</p>
                </div>
                <div class="badge badge-lg" *ngIf="scanResult.result?.plant_confidence">
                  {{ (scanResult.result?.plant_confidence * 100).toFixed(1) }}% Match
                </div>
              </div>
           </div>

           <div class="health-banner mt-4" [class.healthy]="scanResult.result?.is_healthy" [class.diseased]="!scanResult.result?.is_healthy">
              <div class="health-banner-icon">{{ scanResult.result?.is_healthy ? '✨' : '⚠️' }}</div>
              <div class="health-banner-text">
                <h3>{{ scanResult.result?.is_healthy ? 'Plant is Healthy' : 'Disease Detected: ' + scanResult.result?.disease_name }}</h3>
                <p>{{ scanResult.result?.is_healthy ? 'Everything looks good! Keep up the great care.' : scanResult.result?.disease_description }}</p>
              </div>
           </div>

           <div class="result-grid">
             <div class="res-card">
               <div class="res-card-title">🔍 Analysis Details</div>
               <div class="res-info-item">
                 <span class="res-info-label">Confidence</span>
                 <span class="res-info-value">{{ (scanResult.result?.plant_confidence * 100).toFixed(0) }}%</span>
               </div>
               <div class="res-info-item" *ngIf="scanResult.city">
                 <span class="res-info-label">Location</span>
                 <span class="res-info-value">{{ scanResult.city }}, {{ scanResult.region }}</span>
               </div>
               <div class="res-info-item" *ngIf="scanResult.temperature">
                 <span class="res-info-label">Climate</span>
                 <span class="res-info-value">{{ scanResult.temperature }}°C | {{ scanResult.humidity }}%</span>
               </div>
             </div>

             <!-- New Care Guide Cards -->
             <div class="res-card" *ngIf="getCareData()">
               <div class="res-card-title">🪴 Care Guide</div>
               
               <div class="care-detail-item">
                 <div class="care-detail-icon">💧</div>
                 <div class="care-detail-body">
                   <strong>Water ({{ getCareData().water?.level }})</strong>
                   <p>{{ getCareData().water?.instructions }}</p>
                 </div>
               </div>

               <div class="care-detail-item">
                 <div class="care-detail-icon">☀️</div>
                 <div class="care-detail-body">
                   <strong>Sunlight</strong>
                   <p>{{ getCareData().sunlight }}</p>
                 </div>
               </div>

               <div class="care-detail-item">
                 <div class="care-detail-icon">🌱</div>
                 <div class="care-detail-body">
                   <strong>Soil & Potting</strong>
                   <p><strong>Type:</strong> {{ getCareData().soil?.type || 'Standard' }} (pH: {{ getCareData().soil?.ph || 'Neutral' }})</p>
                   <p>{{ getCareData().soil?.instructions }}</p>
                 </div>
               </div>

               <div class="care-detail-item">
                 <div class="care-detail-icon">🧪</div>
                 <div class="care-detail-body">
                   <strong>Fertilizer</strong>
                   <p>{{ getCareData().fertilizer?.instructions }}</p>
                 </div>
               </div>
             </div>

             <div class="res-card" *ngIf="getCareAdvice()?.length">
               <div class="res-card-title">💡 Pro Tips</div>
               <ul class="care-advice-list">
                 <li *ngFor="let tip of getCareAdvice()">{{ tip }}</li>
               </ul>
             </div>
           </div>
        </div>
      </ion-content>
    </div>
  `
})
export class ScanComponent implements OnInit {
  isDragging = false;
  selectedBase64: string | null = null;
  previewUrl: any = null;
  fileName = '';
  analyzing = false;
  userPlantId = '';
  useLocation = true;
  userPlants: any[] = [];
  scanResult: any = null;

  constructor(
    private scanService: ScanService,
    private myPlantsService: MyPlantsService,
    private cdr: ChangeDetectorRef,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.loadUserPlants();
  }

  loadUserPlants() {
    this.myPlantsService.getAll().subscribe(res => {
      this.userPlants = res?.data || res || [];
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        this.previewUrl = base64;
        this.selectedBase64 = base64.split(',')[1];
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt
      });
      this.selectedBase64 = image.base64String || null;
      this.previewUrl = `data:image/${image.format};base64,${image.base64String}`;
      this.fileName = `scan_${new Date().getTime()}.${image.format}`;
      this.cdr.detectChanges();
    } catch (err) {
      console.warn('User cancelled photo or error:', err);
    }
  }

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragging = true; }
  onDragLeave(e: DragEvent) { e.preventDefault(); this.isDragging = false; }
  onDrop(e: DragEvent) { e.preventDefault(); this.isDragging = false; }

  reset() {
    this.selectedBase64 = null;
    this.previewUrl = null;
    this.fileName = '';
    this.scanResult = null;
    this.analyzing = false;
    this.cdr.detectChanges();
  }

  async showToast(message: string, color: string = 'dark') {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'top' });
    await toast.present();
  }

  async analyze() {
    if (!this.selectedBase64) return;
    this.analyzing = true;
    let latitude: number | undefined;
    let longitude: number | undefined;

    if (this.useLocation) {
      try {
        const pos = await Geolocation.getCurrentPosition();
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch (err) {
        console.warn('Geolocation failed:', err);
      }
    }

    const payload = { image_base64: this.selectedBase64, user_plant_id: this.userPlantId || undefined, latitude, longitude };
    this.scanService.performScan(payload).subscribe({
      next: (res) => { this.scanResult = res; this.analyzing = false; this.cdr.detectChanges(); },
      error: (err) => {
        console.error('Scan failed:', err);
        this.showToast('Scan failed. Please check your connection.', 'danger');
        this.analyzing = false;
        this.cdr.detectChanges();
      }
    });
  }

  getCareData() {
    const extra = this.scanResult?.result?.extra_data;
    if (!extra) return null;
    const data = typeof extra === 'string' ? JSON.parse(extra) : extra;
    return data.care;
  }

  getCareAdvice() {
    const extra = this.scanResult?.result?.extra_data;
    if (!extra) return [];
    const data = typeof extra === 'string' ? JSON.parse(extra) : extra;
    return data.care_advice || [];
  }
}
