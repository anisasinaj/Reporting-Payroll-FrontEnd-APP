import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError, map } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class ContractService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  // ===========================
  // 🔹 ADD CONTRACT
  // ===========================
  addContract(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/addContract`;

    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: new HttpHeaders()
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${token}`)
    }).pipe(catchError(this.errorHandler));
  }
  // ===========================
  // 🔹 UPDATE CONTRACT
  // ===========================
  updateContract(contractId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/updateContract/${contractId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================
  // 🔹 DELETE CONTRACT
  // ===========================
  deleteContract(contractId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/deleteContract/${contractId}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================
  // 🔹 GET CONTRACT BY ID
  // ===========================
  getContractById(contractId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/getContractById/${contractId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getContractsByCompanyId(companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/getContractsByCompanyId/${companyId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getContractsForManager(userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/getContractsForManager/${userId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================
  // 🔹 GET ALL CONTRACTS
  // ===========================
  getAllContracts(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/allContracts`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getContractsBySubsId(subsId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/getContractsBySubsId/${subsId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getContractsByClientId(clientId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/getContractsByClientId/${clientId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getContractsOverdue(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/contract/check-overdue`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(err => {
        console.error(err);
        throw err;
      })
    );
  }

  // ===========================
  // 🔹 ERROR HANDLER
  // ===========================
  private errorHandler(httpErrorResponse: HttpErrorResponse) {
    return new Observable((observer: Observer<any>) => {
      observer.error(httpErrorResponse);
    });
  }

  private buildHeaders(token: string | null) {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : ''
    });
  }

}
