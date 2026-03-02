import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = 'https://hrapi.vegagroup.al';

  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD MAINTENANCE
  // ===========================================================
  addMaintenance(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/addMaintenance`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE MAINTENANCE
  // ===========================================================
  updateMaintenance(id: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/updateMaintenance/${id}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE MAINTENANCE
  // ===========================================================
  deleteMaintenance(id: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/deleteMaintenance/${id}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET MAINTENANCE BY ID
  // ===========================================================
  getMaintenanceById(id: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/getMaintenanceById/${id}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET ALL MAINTENANCES
  // ===========================================================
  getAllMaintenances(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/allMaintenances`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET MAINTENANCES BY CONTRACT ID
  // ===========================================================
  getMaintenancesByContractId(contractId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/maintenance/getMaintenancesByContractId/${contractId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 COMMON HEADER BUILDER
  // ===========================================================
  private buildHeaders(token: string | null): HttpHeaders {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  // ===========================================================
  // 🔹 ERROR HANDLER
  // ===========================================================
  private errorHandler(httpErrorResponse: HttpErrorResponse) {
    return new Observable((observer: Observer<any>) => {
      observer.error(httpErrorResponse);
    });
  }
}
