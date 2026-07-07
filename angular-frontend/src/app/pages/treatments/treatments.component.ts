import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonCard, IonCardContent
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-treatments',
  standalone: true,
  imports: [CommonModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton, IonCard, IonCardContent],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>Treatments</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <ion-card class="mt-4">
          <ion-card-content>
            <div class="empty-state" style="padding:40px;text-align:center;">
              <div style="font-size:4rem;">💊</div>
              <h3>No active treatments</h3>
              <p>Your plants are healthy! New treatments will appear here after a diseased scan.</p>
            </div>
          </ion-card-content>
        </ion-card>
      </ion-content>
    </div>
  `
})
export class TreatmentsComponent {}
