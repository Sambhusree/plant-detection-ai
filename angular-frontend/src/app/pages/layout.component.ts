import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../shared/components/sidebar.component';
import { IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, IonRouterOutlet],
  template: `
    <app-sidebar></app-sidebar>
    <ion-router-outlet id="main-content"></ion-router-outlet>
  `
})
export class LayoutComponent {}
