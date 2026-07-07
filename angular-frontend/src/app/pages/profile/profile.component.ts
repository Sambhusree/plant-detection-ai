import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { Geolocation } from '@capacitor/geolocation';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButtons, IonMenuButton, IonButton, IonItem, IonLabel, 
  IonInput, IonList, IonSelect, IonSelectOption, IonCheckbox, 
  IonCard, IonCardContent, ToastController
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButtons, IonMenuButton, IonButton, IonItem, IonLabel, 
    IonInput, IonSelect, IonSelectOption, IonCheckbox, 
    IonCard, IonCardContent
  ],
  template: `
    <div class="ion-page" id="main-content">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
          <ion-title>Profile</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <div *ngIf="user" style="display:flex;align-items:center;gap:16px;margin-bottom:24px;">
          <div style="width:64px;height:64px;border-radius:50%;background:var(--ion-color-primary);color:white;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:bold;">
            {{ user.full_name?.charAt(0) || 'U' }}
          </div>
          <div>
            <h2 style="margin:0;">{{ user.full_name }}</h2>
            <p style="margin:0;opacity:0.7;">{{ user.email }}</p>
          </div>
        </div>

        <div class="grid-2">
          <ion-card class="ion-no-margin">
            <ion-card-content>
              <div class="section-title">✏️ Edit Profile</div>
              <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()">
                <ion-item><ion-label position="stacked">Full Name</ion-label><ion-input formControlName="full_name" placeholder="Jane Doe"></ion-input></ion-item>
                <ion-item><ion-label position="stacked">Phone</ion-label><ion-input type="tel" formControlName="phone" placeholder="+91 99999 99999"></ion-input></ion-item>
                <ion-item><ion-label position="stacked">Avatar URL</ion-label><ion-input type="url" formControlName="avatar_url" placeholder="https://…"></ion-input></ion-item>
                <ion-button expand="block" type="submit" style="margin-top:16px;" [disabled]="loadingProfile">Save Changes</ion-button>
              </form>
            </ion-card-content>
          </ion-card>

          <ion-card class="ion-no-margin">
            <ion-card-content>
              <div class="section-title">⚙️ Preferences</div>
              <form [formGroup]="prefsForm" (ngSubmit)="onUpdatePrefs()">
                <ion-item>
                  <ion-label position="stacked">Experience Level</ion-label>
                  <ion-select formControlName="experience_level">
                    <ion-select-option value="beginner">Beginner</ion-select-option>
                    <ion-select-option value="intermediate">Intermediate</ion-select-option>
                    <ion-select-option value="expert">Expert</ion-select-option>
                  </ion-select>
                </ion-item>
                <ion-item lines="none">
                  <ion-label>Notifications Enabled</ion-label>
                  <ion-checkbox slot="start" formControlName="notifications_enabled"></ion-checkbox>
                </ion-item>
                <ion-button expand="block" type="submit" style="margin-top:16px;" [disabled]="loadingPrefs">Save Preferences</ion-button>
              </form>
            </ion-card-content>
          </ion-card>

          <ion-card class="ion-no-margin">
            <ion-card-content>
              <div class="section-title">🔒 Change Password</div>
              <form [formGroup]="passForm" (ngSubmit)="onChangePass()">
                <ion-item><ion-label position="stacked">Current Password</ion-label><ion-input type="password" formControlName="current_password" placeholder="••••••••"></ion-input></ion-item>
                <ion-item><ion-label position="stacked">New Password</ion-label><ion-input type="password" formControlName="new_password" placeholder="Min 8 characters"></ion-input></ion-item>
                <ion-button expand="block" type="submit" style="margin-top:16px;" [disabled]="loadingPass">Update Password</ion-button>
              </form>
            </ion-card-content>
          </ion-card>

          <ion-card class="ion-no-margin">
            <ion-card-content>
              <div class="section-title">📍 Location</div>
              <p class="text-muted text-sm mt-2">Share your location for weather-aware detection.</p>
              <div *ngIf="locationInfo" class="text-sm" style="margin:12px 0;">{{ locationInfo }}</div>
              <ion-button expand="block" (click)="updateLocation()" [disabled]="loadingLoc">
                <span *ngIf="!loadingLoc">📍 Update Location</span>
                <span *ngIf="loadingLoc">⏳ Accessing GPS...</span>
              </ion-button>
            </ion-card-content>
          </ion-card>
        </div>

        <ion-button expand="block" color="danger" style="margin-top:24px;" (click)="logout()">🚪 Sign Out</ion-button>
      </ion-content>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  user: any = null;
  profileForm: FormGroup;
  prefsForm: FormGroup;
  passForm: FormGroup;
  loadingProfile = false;
  loadingPrefs = false;
  loadingPass = false;
  loadingLoc = false;
  locationInfo = '';

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    this.profileForm = this.fb.group({ full_name: [''], phone: [''], avatar_url: [''] });
    this.prefsForm = this.fb.group({ experience_level: ['beginner'], notifications_enabled: [true] });
    this.passForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit() { this.loadProfile(); this.loadPreferences(); }

  async showToast(message: string, color: string = 'success') {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'top' });
    await toast.present();
  }

  loadProfile() {
    this.userService.getProfile().subscribe(user => {
      this.user = user;
      this.profileForm.patchValue({ full_name: user.full_name, phone: user.phone, avatar_url: user.avatar_url });
    });
  }

  loadPreferences() { this.userService.getPreferences().subscribe(prefs => this.prefsForm.patchValue(prefs)); }

  onUpdateProfile() {
    this.loadingProfile = true;
    this.userService.updateProfile(this.profileForm.value).subscribe({
      next: (user) => { this.user = user; this.loadingProfile = false; this.showToast('Profile updated!'); },
      error: () => { this.loadingProfile = false; this.showToast('Failed to update profile.', 'danger'); }
    });
  }

  onUpdatePrefs() {
    this.loadingPrefs = true;
    this.userService.updatePreferences(this.prefsForm.value).subscribe({
      next: () => { this.loadingPrefs = false; this.showToast('Preferences saved!'); },
      error: () => { this.loadingPrefs = false; this.showToast('Failed.', 'danger'); }
    });
  }

  onChangePass() {
    if (this.passForm.invalid) return;
    this.loadingPass = true;
    this.userService.changePassword(this.passForm.value).subscribe({
      next: () => { this.loadingPass = false; this.passForm.reset(); this.showToast('Password updated!'); },
      error: (err) => { this.showToast(err.error?.message || 'Failed to update password.', 'danger'); this.loadingPass = false; }
    });
  }

  async updateLocation() {
    this.loadingLoc = true;
    try {
      const pos = await Geolocation.getCurrentPosition();
      const data = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      this.userService.updateLocation(data).subscribe({
        next: () => { this.locationInfo = `Updated: ${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`; this.loadingLoc = false; this.showToast('Location updated!'); },
        error: () => { this.loadingLoc = false; this.showToast('Server error.', 'danger'); }
      });
    } catch { this.locationInfo = 'GPS access denied.'; this.loadingLoc = false; this.showToast('GPS access denied.', 'danger'); }
  }

  logout() {
    if (confirm('Sign out?')) { this.authService.logout(); this.router.navigate(['/login']); }
  }
}
