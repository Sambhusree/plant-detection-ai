import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { 
  IonContent, IonItem, IonLabel, IonInput, 
  IonButton, IonCard, IonCardContent
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    IonContent, IonItem, IonLabel, IonInput, 
    IonButton, IonCard, IonCardContent
  ],
  template: `
    <div class="ion-page">
      <ion-content class="ion-padding" style="--background: #0a0f0d;">
        <div class="auth-bg">
          <div class="auth-bg-blob blob-1"></div>
          <div class="auth-bg-blob blob-2"></div>
        </div>

        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100%;">
          <div style="margin-bottom:32px;text-align:center;">
            <div style="font-size:4rem;">🌿</div>
            <h1 style="font-size:2rem;font-weight:bold;margin-top:8px;color:#f0fdf4;">PlantAI</h1>
          </div>

          <ion-card style="width:100%;max-width:400px;border-radius:16px;--background:#111;--color:#f0fdf4;">
            <ion-card-content>
              <div *ngIf="activeTab !== 'forgot'" style="display:flex;gap:8px;margin-bottom:24px;">
                <ion-button [fill]="activeTab === 'login' ? 'solid' : 'clear'" (click)="setTab('login')">Sign In</ion-button>
                <ion-button [fill]="activeTab === 'register' ? 'solid' : 'clear'" (click)="setTab('register')">Sign Up</ion-button>
              </div>

              <!-- Login -->
              <div *ngIf="activeTab === 'login'">
                <h2 style="font-weight:bold;">Welcome back</h2>
                <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
                  <ion-item><ion-label position="stacked">Email</ion-label><ion-input type="email" formControlName="email" placeholder="you@example.com"></ion-input></ion-item>
                  <ion-item>
                    <ion-label position="stacked">Password</ion-label>
                    <ion-input [type]="showPassword ? 'text' : 'password'" formControlName="password" placeholder="••••••••"></ion-input>
                    <ion-button slot="end" fill="clear" (click)="showPassword = !showPassword">{{ showPassword ? '🙈' : '👁️' }}</ion-button>
                  </ion-item>
                  <div style="text-align:right;margin:8px 0;">
                    <ion-button fill="clear" size="small" (click)="setTab('forgot')">Forgot password?</ion-button>
                  </div>
                  <div *ngIf="loginError" style="color:#ef4444;margin-bottom:12px;font-size:0.9rem;">{{ loginError }}</div>
                  <ion-button expand="block" type="submit" [disabled]="loading">
                    <span *ngIf="!loading">Sign In</span>
                    <span *ngIf="loading">⏳ Loading...</span>
                  </ion-button>
                </form>
              </div>

              <!-- Register -->
              <div *ngIf="activeTab === 'register'">
                <h2 style="font-weight:bold;">Create account</h2>
                <form [formGroup]="registerForm" (ngSubmit)="onRegister()">
                  <ion-item><ion-label position="stacked">Full Name</ion-label><ion-input type="text" formControlName="full_name" placeholder="Jane Doe"></ion-input></ion-item>
                  <ion-item><ion-label position="stacked">Username *</ion-label><ion-input type="text" formControlName="username" placeholder="janedoe"></ion-input></ion-item>
                  <ion-item><ion-label position="stacked">Email *</ion-label><ion-input type="email" formControlName="email" placeholder="you@example.com"></ion-input></ion-item>
                  <ion-item><ion-label position="stacked">Password *</ion-label><ion-input [type]="showPassword ? 'text' : 'password'" formControlName="password" placeholder="Min 8 characters"></ion-input></ion-item>
                  <div *ngIf="registerError" style="color:#ef4444;margin:12px 0;">{{ registerError }}</div>
                  <div *ngIf="registerSuccess" style="color:#4ade80;margin:12px 0;">🎉 Account created! Please sign in.</div>
                  <ion-button expand="block" type="submit" [disabled]="loading">
                    <span *ngIf="!loading">Create Account</span>
                    <span *ngIf="loading">⏳ Loading...</span>
                  </ion-button>
                </form>
              </div>

              <!-- Forgot -->
              <div *ngIf="activeTab === 'forgot'">
                <ion-button fill="clear" size="small" (click)="setTab('login')">← Back</ion-button>
                <h2 style="font-weight:bold;">Reset Password</h2>
                <form [formGroup]="forgotForm" (ngSubmit)="onForgot()">
                  <ion-item><ion-label position="stacked">Email</ion-label><ion-input type="email" formControlName="email" placeholder="you@example.com"></ion-input></ion-item>
                  <div *ngIf="forgotError" style="color:#ef4444;margin:12px 0;">{{ forgotError }}</div>
                  <div *ngIf="forgotSuccess" style="color:#4ade80;margin:12px 0;">📧 Reset link sent.</div>
                  <ion-button expand="block" type="submit" [disabled]="loading">
                    <span *ngIf="!loading">Send Reset Link</span>
                    <span *ngIf="loading">⏳ Sending...</span>
                  </ion-button>
                </form>
              </div>
            </ion-card-content>
          </ion-card>
        </div>
      </ion-content>
    </div>
  `,
  styles: [`
    .auth-bg { position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: -1; overflow: hidden; }
    .auth-bg-blob { position: absolute; width: 300px; height: 300px; filter: blur(80px); border-radius: 50%; opacity: 0.15; }
    .blob-1 { top: -50px; right: -50px; background: #10b981; }
    .blob-2 { bottom: -50px; left: -50px; background: #3b82f6; }
  `]
})
export class LoginComponent {
  activeTab: 'login' | 'register' | 'forgot' = 'login';
  showPassword = false;
  loading = false;
  loginError = '';
  registerError = '';
  registerSuccess = false;
  forgotError = '';
  forgotSuccess = false;
  loginForm: FormGroup;
  registerForm: FormGroup;
  forgotForm: FormGroup;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
    this.registerForm = this.fb.group({ email: ['', [Validators.required, Validators.email]], username: ['', [Validators.required, Validators.minLength(3)]], password: ['', [Validators.required, Validators.minLength(8)]], full_name: [''], phone: [''] });
    this.forgotForm = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  }

  setTab(tab: 'login' | 'register' | 'forgot') { this.activeTab = tab; this.loginError = ''; this.registerError = ''; this.forgotError = ''; }

  onLogin() {
    if (this.loginForm.invalid) return;
    this.loading = true; this.loginError = '';
    this.authService.login(this.loginForm.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => { this.loginError = err.error?.message || 'Login failed.'; this.loading = false; }
    });
  }

  onRegister() {
    if (this.registerForm.invalid) return;
    this.loading = true; this.registerError = ''; this.registerSuccess = false;
    this.authService.register(this.registerForm.value).subscribe({
      next: () => { this.registerSuccess = true; this.loading = false; setTimeout(() => this.setTab('login'), 2000); },
      error: (err) => { this.registerError = err.error?.message || 'Registration failed.'; this.loading = false; }
    });
  }

  onForgot() {
    if (this.forgotForm.invalid) return;
    this.loading = true;
    this.authService.register(this.forgotForm.value).subscribe({ error: () => { this.forgotSuccess = true; this.loading = false; } });
  }
}
