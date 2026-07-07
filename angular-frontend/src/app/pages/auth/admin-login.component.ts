import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-body">
      <div class="auth-bg">
        <div class="auth-bg-blob blob-1" style="background:radial-gradient(circle,#3b82f6,#1d4ed8)"></div>
        <div class="auth-bg-blob blob-2" style="background:radial-gradient(circle,#8b5cf6,#6d28d9)"></div>
        <div class="auth-bg-blob blob-3" style="background:radial-gradient(circle,#06b6d4,#0284c7)"></div>
      </div>

      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-icon" style="filter:drop-shadow(0 0 12px rgba(96,165,250,0.6))">🛡️</div>
          <span class="brand-name" style="background:linear-gradient(135deg,#60a5fa,#818cf8);-webkit-background-clip:text;background-clip:text">Admin Portal</span>
        </div>

        <div class="auth-card">
          <h1 class="auth-title">Admin Sign In</h1>
          <p class="auth-subtitle">Restricted access — authorized personnel only</p>
          <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
            <div class="form-group">
              <label class="form-label">Email</label>
              <div class="input-wrap">
                <span class="input-icon">✉️</span>
                <input type="email" formControlName="email" class="form-input" placeholder="admin@plantai.com" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="input-wrap">
                <span class="input-icon">🔒</span>
                <input [type]="showPassword ? 'text' : 'password'" formControlName="password" class="form-input" placeholder="••••••••" />
                <button type="button" class="toggle-password" (click)="showPassword = !showPassword">
                  {{ showPassword ? '🙈' : '👁️' }}
                </button>
              </div>
            </div>
            <div *ngIf="error" class="alert alert-error">{{ error }}</div>
            <button type="submit" class="btn-primary btn-full" [disabled]="loading" style="background:linear-gradient(135deg,#3b82f6,#8b5cf6)">
              <span *ngIf="!loading">🛡️ Sign In as Admin</span>
              <span *ngIf="loading">⏳ Loading...</span>
            </button>
          </form>
          <div style="text-align:center;margin-top:16px">
            <a routerLink="/login" class="link-sm">← Back to user login</a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  loading = false;
  error = '';
  showPassword = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onLogin() {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.error = '';

    this.authService.adminLogin(this.loginForm.value).subscribe({
      next: () => {
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed.';
        this.loading = false;
      }
    });
  }
}
