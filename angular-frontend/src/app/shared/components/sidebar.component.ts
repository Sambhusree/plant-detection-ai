import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { 
  IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonList, IonItem, IonLabel, IonMenuToggle
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    IonMenu, IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonItem, IonLabel, IonMenuToggle
  ],
  template: `
    <ion-menu contentId="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-title>🌿 PlantAI</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <ion-list>
          <ion-menu-toggle auto-hide="false">
            <ion-item routerLink="/dashboard" routerLinkActive="active" detail="false" lines="none">
              <ion-label>📊 Dashboard</ion-label>
            </ion-item>
            <ion-item routerLink="/scan" routerLinkActive="active" detail="false" lines="none">
              <ion-label>📸 Scan Plant</ion-label>
            </ion-item>
            <ion-item routerLink="/scan-history" routerLinkActive="active" detail="false" lines="none">
              <ion-label>📜 History</ion-label>
            </ion-item>
            <ion-item routerLink="/my-plants" routerLinkActive="active" detail="false" lines="none">
              <ion-label>🪴 My Plants</ion-label>
            </ion-item>
            <ion-item routerLink="/plant-library" routerLinkActive="active" detail="false" lines="none">
              <ion-label>📚 Library</ion-label>
            </ion-item>
            <ion-item routerLink="/treatments" routerLinkActive="active" detail="false" lines="none">
              <ion-label>💊 Treatments</ion-label>
            </ion-item>
            <div style="height:1px;background:rgba(255,255,255,0.1);margin:8px 16px;"></div>
            <ion-item routerLink="/notifications" routerLinkActive="active" detail="false" lines="none">
              <ion-label>🔔 Notifications</ion-label>
            </ion-item>
            <ion-item routerLink="/profile" routerLinkActive="active" detail="false" lines="none">
              <ion-label>👤 Profile</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
      </ion-content>
    </ion-menu>
  `,
  styles: [`
    ion-item.active {
      --background: rgba(16, 185, 129, 0.15);
      --color: var(--ion-color-primary);
      font-weight: bold;
    }
  `]
})
export class SidebarComponent {}
