import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
    providedIn: 'root'
})
export class DailyReportService {

    private apiUrl = environment.apiUrl;
    // private apiUrl = 'http://localhost:3001';
    // private apiUrl = "https://hrapi.vegagroup.al";

    constructor(private httpClient: HttpClient) { }
    // ===========================================================
    // 🔹 ADD BULK DAILY REPORTS
    // ===========================================================
    bulkAddReports(data: any): Observable<any> {
        const token = localStorage.getItem('authToken');
        const url = `${this.apiUrl}/api/dailyReports/bulkAdd`;

        return this.httpClient.post(url, data, {
            observe: 'body',
            withCredentials: true,
            headers: this.buildHeaders(token)
        }).pipe(
            catchError(this.errorHandler)
        );
    }

    
    // ===========================================================
    // 🔹 BUILD HEADERS
    // ===========================================================
    private buildHeaders(token: string | null): HttpHeaders {
        let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        if (token) {
            headers = headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    }

    // ===========================================================
    // 🔹 ERROR HANDLER
    // ===========================================================
    private errorHandler(error: any) {
        console.error('API Error:', error);
        return throwError(() => error);
    }
}
