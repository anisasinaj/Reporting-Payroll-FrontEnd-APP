import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = 'https://hrapi.vegagroup.al';

  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD CLIENT
  // ===========================================================
  addClient(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/addClient`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE CLIENT
  // ===========================================================
  updateClient(clientId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/updateClient/${clientId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE CLIENT (soft delete)
  // ===========================================================
  deleteClient(clientId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/deleteClient/${clientId}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET CLIENT BY ID
  // ===========================================================
  getClientById(clientId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/getClient/${clientId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================================================
  // 🔹 GET ALL CLIENTS
  // ===========================================================
  getAllClients(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/getAllClients`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET CLIENTS BY COMPANY
  // ===========================================================
  getClientsByCompany(companyId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/byCompany/${companyId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET CLIENTS BY SUBS ID
  // ===========================================================
  getClientsBySubsId(subsId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/client/bySubs/${subsId}`;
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