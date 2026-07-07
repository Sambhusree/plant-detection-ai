import { Routes } from '@angular/router';
import { LayoutComponent } from './pages/layout.component';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./pages/auth/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./pages/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [adminGuard]
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'scan',
        loadComponent: () => import('./pages/scan/scan.component').then(m => m.ScanComponent)
      },
      {
        path: 'scan-history',
        loadComponent: () => import('./pages/scan-history/scan-history.component').then(m => m.ScanHistoryComponent)
      },
      {
        path: 'scan-detail/:id',
        loadComponent: () => import('./pages/scan-detail/scan-detail.component').then(m => m.ScanDetailComponent)
      },
      {
        path: 'my-plants',
        loadComponent: () => import('./pages/my-plants/my-plants.component').then(m => m.MyPlantsComponent)
      },
      {
        path: 'plant-library',
        loadComponent: () => import('./pages/plant-library/plant-library.component').then(m => m.PlantLibraryComponent)
      },
      {
        path: 'treatments',
        loadComponent: () => import('./pages/treatments/treatments.component').then(m => m.TreatmentsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./pages/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
