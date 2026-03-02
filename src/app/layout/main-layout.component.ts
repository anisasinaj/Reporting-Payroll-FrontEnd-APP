// app/layout/main-layout.component.ts
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, AsyncPipe, NgIf,
    MatSidenavModule, MatToolbarModule, MatListModule, MatButtonModule
  ],
  template: `
  <mat-sidenav-container class="layout">
    <mat-sidenav mode="side" opened>
      <div class="logo">🌸 HR System</div>
      <mat-nav-list>
        <a mat-list-item routerLink="/users">👤 Users</a>
        <a mat-list-item routerLink="/projects">🗂 Projects</a>
        <a mat-list-item routerLink="/reports">📄 Reports</a>
        <a mat-list-item routerLink="/settings">⚙️ Settings</a>
      </mat-nav-list>
    </mat-sidenav>

    <mat-sidenav-content>
      <mat-toolbar color="primary">
        <span class="flex"></span>

        <!-- Shfaq emrin nëse je loguar -->
        <span *ngIf="(auth.user$ | async) as u" class="mr-2">Hi, {{ u.name }}</span>

        <!-- Fshi/hiq butonin kur s’ka user -->
        <button mat-button
                *ngIf="auth.user$ | async"
                (click)="onLogout()"
                [disabled]="loggingOut">
          {{ loggingOut ? 'Logging out…' : 'Logout' }}
        </button>
      </mat-toolbar>

      <div class="page-content">
        <router-outlet></router-outlet>
      </div>
    </mat-sidenav-content>
  </mat-sidenav-container>
  `,
  styles: [`
    .layout { height: 100vh; }
    .logo { font-size: 18px; font-weight: 600; padding: 16px; }
    .page-content { padding: 20px; }
    .flex { flex: 1 1 auto; }
    .mr-2 { margin-right: 12px; }
  `]
})
export class MainLayoutComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  loggingOut = false;

  onLogout() {
    this.loggingOut = true;
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => this.loggingOut = false
    });
  }
}
