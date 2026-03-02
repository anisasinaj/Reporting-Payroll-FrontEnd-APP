import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class TicketService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = 'https://hrapi.vegagroup.al';

  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD TICKET
  // ===========================================================
  addTicket(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/addTicket`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE TICKET
  // ===========================================================
  updateTicket(ticketId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/updateTicket/${ticketId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE TICKET
  // ===========================================================
  deleteTicket(ticketId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/deleteTicket/${ticketId}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET TICKET BY ID
  // ===========================================================
  getTicketById(ticketId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/getTicket/${ticketId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET ALL TICKETS
  // ===========================================================
  getAllTickets(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/getAllTickets`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getTicketsByContractId(contractId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/ticket/getTicketsByContractId/${contractId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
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
