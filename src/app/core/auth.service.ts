import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

export interface AuthUser { user_id:number; name:string; email:string; role:string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  user$ = new BehaviorSubject<AuthUser | null>(null);

  login(email: string, password: string) {
    return this.http.post<{user:AuthUser}>('/api/auth/login', { email, password }, { withCredentials: true })
      .pipe(tap(res => this.user$.next(res.user)));
  }


  me() { return this.http.get<{user:AuthUser}>('/api/auth/me', { withCredentials: true })
    .pipe(tap(res => this.user$.next(res.user))); }

  logout() { return this.http.post('/api/auth/logout', {}, { withCredentials: true })
    .pipe(tap(() => this.user$.next(null))); }

  
}
