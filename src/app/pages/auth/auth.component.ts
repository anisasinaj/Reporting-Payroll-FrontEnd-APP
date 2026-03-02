import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  template: `
  <div class="auth-wrap">
    <div class="card">
      <div class="logo"><span>🧾</span></div>

      <h1>Work & Payroll</h1>
      <p class="subtitle">Manage your work reports and payroll</p>

      <div class="tabs">
        <button [class.active]="mode==='login'" (click)="mode='login'">Login</button>
      </div>

      <!-- LOGIN -->
      <form *ngIf="mode==='login'" [formGroup]="loginForm" (ngSubmit)="doLogin()">
        <label>Email</label>
        <input type="email" placeholder="you@example.com" formControlName="email">
        <label>Password</label>
        <input type="password" placeholder="Password" formControlName="password">
        <p *ngIf="error" class="error">{{error}}</p>
        <button class="primary" type="submit" [disabled]="loginForm.invalid || loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

   
    </div>
  </div>
  `,
  styles: [`
    :host { display:block; }
    .auth-wrap{
      min-height:100vh; display:flex; align-items:center; justify-content:center;
      background: radial-gradient(60% 60% at 20% 10%, #eef2ff 0%, transparent 70%) , #f7f9fc;
      padding:24px;
    }
    .card{
      width: 520px; max-width: 92vw; background:#fff; border-radius:20px;
      box-shadow: 0 20px 50px rgba(20,20,43,.06);
      padding: 28px 28px 32px; text-align:left;
      border:1px solid #eef0f4;
    }
    .logo{
      width:64px; height:64px; border-radius:16px; background:#2f5bff; display:grid; place-items:center;
      color:#fff; font-size:28px; margin:0 auto 12px auto;
      box-shadow:0 8px 20px rgba(47,91,255,.3);
    }
    h1{ text-align:center; margin:6px 0 4px; font-size:28px; font-weight:700; color:#1f2a44;}
    .subtitle{ text-align:center; color:#667085; margin:0 0 16px; }
    .tabs{
      display:flex; background:#f2f4f7; border-radius:14px; padding:6px; gap:6px; margin: 8px 0 16px;
    }
    .tabs button{
      flex:1; border:none; background:transparent; padding:10px 14px; border-radius:10px; font-weight:600; color:#475467; cursor:pointer;
    }
    .tabs button.active{ background:#fff; box-shadow:0 1px 2px rgba(16,24,40,.06); color:#1f2a44; }
    form{ display:flex; flex-direction:column; gap:10px; margin-top:6px; }
    label{ font-size:13px; color:#475467; }
    input{
      height:44px; padding:10px 12px; border:1px solid #e4e7ec; border-radius:10px; outline:none;
      font-size:14px; background:#fff; transition:border-color .15s;
    }
    input:focus{ border-color:#2f5bff; box-shadow:0 0 0 4px rgba(47,91,255,.08); }
    .primary{
      margin-top:8px; height:46px; border:none; border-radius:12px;
      background:#2f5bff; color:#fff; font-weight:700; cursor:pointer;
      box-shadow:0 10px 24px rgba(47,91,255,.25);
    }
    .primary:disabled{ opacity:.6; cursor:not-allowed; box-shadow:none; }
    .error{ color:#d92d20; margin:4px 0 0; font-size:13px; }
  `]
})
export class AuthComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  mode: 'login' | 'signup' = 'login';
  loading = false;
  error = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });



  doLogin() {
    if (this.loginForm.invalid) return;
    this.loading = true; this.error = '';
    const { email, password } = this.loginForm.value;
    this.auth.login(email!, password!).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/users']); },
      error: (e) => { this.loading = false; this.error = e?.error?.message || 'Login failed'; }
    });
  }


}
