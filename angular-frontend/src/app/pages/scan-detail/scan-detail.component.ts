import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ScanService } from '../../core/services/scan.service';
import { FormatDatePipe } from '../../shared/pipes/date.pipes';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonBackButton, IonSkeletonText, 
  IonCard, IonCardContent, IonBadge
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-scan-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonBackButton, IonSkeletonText, 
    IonCard, IonCardContent, IonBadge
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-back-button defaultHref="/scan-history"></ion-back-button></ion-buttons>
          <ion-title>Diagnostic Report</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div *ngIf="loading">
           <ion-skeleton-text [animated]="true" style="height:300px;border-radius:16px;margin-bottom:16px;display:block;"></ion-skeleton-text>
           <ion-skeleton-text [animated]="true" style="height:200px;border-radius:16px;display:block;"></ion-skeleton-text>
        </div>

        <div *ngIf="!loading && scan" class="result-section">
          <div style="border-radius:16px;overflow:hidden;position:relative;height:300px;background:#000;">
            <img [src]="scan.image_url" style="width:100%;height:100%;object-fit:cover;" alt="plant" />
            <div style="position:absolute;bottom:0;left:0;right:0;padding:16px;background:linear-gradient(transparent,rgba(0,0,0,0.8));color:white;">
              <h2 style="margin:0;">{{ scan.result?.identified_plant_name }}</h2>
              <p style="margin:4px 0 0;opacity:0.8;">{{ scan.result?.identified_scientific_name }}</p>
            </div>
            <ion-badge color="primary" style="position:absolute;top:16px;right:16px;padding:8px 12px;font-size:1rem;">
              {{ (scan.result?.plant_confidence * 100).toFixed(1) }}% Match
            </ion-badge>
          </div>

          <div class="health-banner mt-4" [class.healthy]="scan.result?.is_healthy" [class.diseased]="!scan.result?.is_healthy">
            <div class="health-banner-icon">{{ scan.result?.is_healthy ? '✨' : '⚠️' }}</div>
            <div class="health-banner-text">
              <h3>{{ scan.result?.is_healthy ? 'Plant is Healthy' : 'Disease Detected' }}</h3>
              <p>{{ scan.result?.is_healthy ? 'Everything looks good!' : 'Detected: ' + scan.result?.disease_name }}</p>
            </div>
          </div>

          <div class="grid-2 mt-4">
            <ion-card class="ion-no-margin">
              <ion-card-content>
                <div class="section-title">Diagnostic Summary</div>
                <p class="text-muted text-sm mt-2">{{ scan.result?.disease_description || 'No specific disease description available.' }}</p>
                <div *ngIf="extraData?.symptoms?.length" class="mt-4">
                   <div class="diag-point-item" *ngFor="let s of extraData.symptoms">
                     <div class="diag-point-title">Symptom</div>
                     <div class="diag-point-desc">{{ s }}</div>
                   </div>
                </div>
              </ion-card-content>
            </ion-card>

            <ion-card class="ion-no-margin">
              <ion-card-content>
                <div class="section-title">🪴 Care Guide</div>
                
                <div class="care-detail-item mt-4">
                  <div class="care-detail-icon">💧</div>
                  <div class="care-detail-body">
                    <strong>Water ({{ extraData.care?.water?.level || extraData.care?.watering }})</strong>
                    <p>{{ extraData.care?.water?.instructions || 'Standard watering' }}</p>
                  </div>
                </div>

                <div class="care-detail-item">
                  <div class="care-detail-icon">☀️</div>
                  <div class="care-detail-body">
                    <strong>Sunlight</strong>
                    <p>{{ extraData.care?.sunlight }}</p>
                  </div>
                </div>

                <div class="care-detail-item" *ngIf="extraData.care?.soil">
                  <div class="care-detail-icon">🌱</div>
                  <div class="care-detail-body">
                    <strong>Soil & Potting</strong>
                    <p><strong>Type:</strong> {{ extraData.care?.soil?.type }} (pH: {{ extraData.care?.soil?.ph }})</p>
                    <p>{{ extraData.care?.soil?.instructions }}</p>
                  </div>
                </div>

                <div class="care-detail-item" *ngIf="extraData.care?.fertilizer">
                  <div class="care-detail-icon">🧪</div>
                  <div class="care-detail-body">
                    <strong>Fertilizer</strong>
                    <p>{{ extraData.care?.fertilizer?.instructions }}</p>
                  </div>
                </div>
              </ion-card-content>
            </ion-card>
          </div>

          <ion-card class="mt-4" *ngIf="!scan.result?.is_healthy">
             <ion-card-content>
               <div class="section-title">Recovery Plan</div>
               <div class="timeline mt-4">
                  <div class="timeline-item" *ngFor="let r of extraData?.remedies; let i = index">
                     <div class="timeline-step">Step {{ i + 1 }}</div>
                     <div class="timeline-content">{{ r }}</div>
                  </div>
               </div>
             </ion-card-content>
          </ion-card>
        </div>
      </ion-content>
    </div>
  `
})
export class ScanDetailComponent implements OnInit {
  scan: any = null;
  extraData: any = {};
  loading = true;

  constructor(private route: ActivatedRoute, private scanService: ScanService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadDetail(id);
  }

  loadDetail(id: string) {
    this.scanService.getDetail(id).subscribe({
      next: (res) => { this.scan = res; this.parseExtraData(); this.loading = false; },
      error: () => this.loading = false
    });
  }

  parseExtraData() {
    const raw = this.scan.result?.extra_data;
    try { this.extraData = typeof raw === 'string' ? JSON.parse(raw) : (raw || {}); }
    catch (e) { this.extraData = {}; }
  }
}
