// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  // ===============================
  // 🔹 Merr të gjitha monedhat
  // ===============================
  getAllCurrencies(): Observable<any> {

    const token = localStorage.getItem('authToken') ?? '';

    const url = `${this.apiUrl}/api/currency/getAllCurrencies`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ➤ Merr kursin për një datë të caktuar
  getCurrencyByDate(date: string | Date): Observable<any> {
    if (!date) {
      return throwError(() => new Error('Date is required'));
    }

    // Nëse date është Date object, e kthejmë në YYYY-MM-DD për URL
    let formattedDate: string;
    if (date instanceof Date) {
      const y = date.getFullYear();
      const m = ('0' + (date.getMonth() + 1)).slice(-2);
      const d = ('0' + date.getDate()).slice(-2);
      formattedDate = `${y}-${m}-${d}`;
    } else {
      formattedDate = date;
    }

    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/currency/getCurrencyByDate/${formattedDate}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================
  // 🔹 ERROR HANDLER
  // ===========================
  private buildHeaders(token: string | null): HttpHeaders {
    let headersConfig: any = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headersConfig['Authorization'] = `Bearer ${token}`;
    }
    return new HttpHeaders(headersConfig);
  }

  private errorHandler(error: any) {
    console.error('Currency Service Error', error);
    return throwError(error || 'Server error');
  }
}
