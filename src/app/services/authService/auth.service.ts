// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

   private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001'; 
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  // ===========================
  // 🔹 LOGIN
  // ===========================
  login(data: { email: string; password: string }): Observable<any> {
    return this.httpClient.post(`${this.apiUrl}/api/auth/login`, data, { withCredentials: true }).pipe(
      tap((res: any) => {
        // Ruaj user info
        localStorage.setItem('user', JSON.stringify(res.user));

        // Ruaj rolin në lower case për lehtësi
        if (res.user?.role) {
          localStorage.setItem('role', res.user.role.toLowerCase());
        }

        // Ruaj refreshToken në localStorage
        if (res.refreshToken) {
          localStorage.setItem('authToken', res.refreshToken);
        }
      }),
      catchError(this.errorHandler)
    );
  }



  // ===========================
  // 🔹 LOGOUT
  // ===========================
  logout(): Observable<any> {
    const url = `${this.apiUrl}/api/auth/logout`;
    return this.httpClient.post(url, {}, {
      observe: 'body',
      withCredentials: true,
      headers: new HttpHeaders().set('Content-Type', 'application/json')
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================
  // 🔹 GET ME
  // ===========================
  me(): Observable<any> {
    const url = `${this.apiUrl}/api/auth/me`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: new HttpHeaders().set('Content-Type', 'application/json')
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getRole(): string {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return (user.role || '').toLowerCase();
  }
  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    const body = { currentPassword, newPassword };
    return this.httpClient.post(`${this.apiUrl}/api/auth/change-password`, body, { withCredentials: true }).pipe(
      catchError(err => {
        console.error('Change password error:', err);
        return throwError(() => err);
      })
    );
  }

  // ===========================
  // 🔹 ERROR HANDLER
  // ===========================
  private errorHandler(error: any) {
    console.error('AuthService error:', error);
    return throwError(() => error);
  }
}
