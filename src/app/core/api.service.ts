import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient); // në dev përdorim proxy → URL nis me /api

  get<T>(url: string, params?: HttpParams): Observable<T> {
    return this.http.get<T>(url, { params }).pipe(catchError(this.handle));
  }
  post<T>(url: string, body: unknown): Observable<T> {
    return this.http.post<T>(url, body).pipe(catchError(this.handle));
  }
  put<T>(url: string, body: unknown): Observable<T> {
    return this.http.put<T>(url, body).pipe(catchError(this.handle));
  }
  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(url).pipe(catchError(this.handle));
  }

  private handle(err: HttpErrorResponse) {
    console.error('[API ERROR]', err);
    const msg = (err.error && (err.error.message || err.error.error)) || err.statusText || 'Request failed';
    return throwError(() => new Error(msg));
  }
}
