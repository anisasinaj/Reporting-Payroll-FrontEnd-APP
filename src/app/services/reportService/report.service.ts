import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";
  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD REPORT
  // ===========================================================
  addReport(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/addReport`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE REPORT
  // ===========================================================
  updateReport(reportId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/updateReport/${reportId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE (CLOSE) REPORT
  // ===========================================================
  deleteReport(reportId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/deleteReport/${reportId}`;
    return this.httpClient.put(url, {}, { // backend përdor PUT për close
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET ALL REPORTS
  // ===========================================================
  getAllReports(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getAllReports`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET REPORTS BY PROJECT
  // ===========================================================
  getReportsByProject(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getReportByProject/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET REPORTS BY EMPLOYEE
  // ===========================================================
  getReportsByEmployee(employeeId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getReportByEmployee/${employeeId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET REPORTS BY MANAGER
  // ===========================================================
  getReportsByManager(managerId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getReportByManager/${managerId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getReportsByCompany(companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getReportByCompany/${companyId}`;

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

  addReportForListOfUsers(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/addReportForListOfUsers`;

    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  getUsersNoReport(projectId: number, managerId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/no-report/${projectId}/${managerId}`;
    return this.httpClient.get(url, {
      headers: this.buildHeaders(token),
      withCredentials: true
    }).pipe(catchError(this.errorHandler));
  }
  // ===========================================================
  // 🔹 GENERATE MONTHLY REPORT
  // ===========================================================
  // GENERATE MONTHLY REPORT FOR USER
  generateMonthlyReportForUser(employee_id: number, month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/generateMonthlyReport`;
    const body = { employee_id, month, year };

    return this.httpClient.post(url, body, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }


  // ===========================================================
  // 🔹 GET MONTHLY REPORT BY ID
  // ===========================================================
  getMonthlyReport(reportId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getMonthlyReport/${reportId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // GET: All monthly reports (admin/hr)
  getAllMonthlyReports(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/allMonthlyReport`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // GET: Monthly reports by user (employee)
  getMonthlyReportsByUser(userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/userMonthlyReport/${userId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // GET: Monthly reports by manager
  getMonthlyReportsByManager(managerId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/managerMonthlyReport/${managerId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  getMonthlyReportsByCompany(companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/getMonthlyReportsByCompany/${companyId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }



  // GET: Monthly reports by project
  getMonthlyReportsByProject(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/projectMonthlyReport/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  deleteMonthlyReport(monthlyReportId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/deleteMonthlyReport/${monthlyReportId}`;
    return this.httpClient.put(url, {}, { // backend përdor PUT për close
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  getUsersWithoutTodayReport(managerId: number, projectId: number, reportDate: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/users-without-today-report`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token),
      params: {
        manager_id: managerId,
        project_id: projectId,
        report_date: reportDate
      }
    }).pipe(catchError(this.errorHandler));
  }

  // getReportsByDate(date: string): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const url = `${this.apiUrl}/api/reports/byDate/${date}`;

  //   return this.httpClient.get(url, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(
  //     catchError(this.errorHandler)
  //   );
  // }

  getReportsByDate(date: string, userId?: number, role?: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/reports/byDate?date=${date}`;
    if (userId && role) {
      url += `&userId=${userId}&role=${role}`;
    }
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getReportsByDateByCompany(date: string, companyId?: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/reports/getCompanyReportsbyDate?date=${date}`;

    if (companyId) {
      url += `&companyId=${companyId}`;
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getReportsByMonth(month: string, userId?: number, role?: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/reports/byMonth?month=${month}`;

    if (userId && role) {
      url += `&userId=${userId}&role=${role}`;
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }


  getReportDates(): Observable<any> {
    return this.httpClient.get(`${this.apiUrl}/api/reports/dates`, { withCredentials: true })
      .pipe(
        catchError(err => {
          console.error(err);
          throw err;
        })
      );
  }

  // Metoda e re: merr muajt që kemi raporte
  getMonthlyReportMonths(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/months`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getMonthlyReportMonthsByUser(userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/months/user/${userId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // getMonthlyTimesheetReport(month: string): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const encodedMonth = encodeURIComponent(month);

  //   const url = `${this.apiUrl}/api/reports/getMonthlyTimeSheet`;
  //   return this.httpClient.get(url, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(catchError(this.errorHandler));
  // }
  // getMonthlyTimesheetReport(month: string): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const encodedMonth = encodeURIComponent(month);

  //   const url = `${this.apiUrl}/api/reports/getMonthlyTimeSheet/${encodedMonth}`;
  //   return this.httpClient.get(url, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(catchError(this.errorHandler));
  // }
  getMonthlyTimesheetReport(month: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month); // "12/2025" → "12%2F2025"

    const url = `${this.apiUrl}/api/reports/getMonthlyTimeSheet?month=${encodedMonth}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getMonthlyTimesheetReportByCompany(companyId: number, month: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month);

    const url = `${this.apiUrl}/api/reports/getMonthlyTimeSheet/${companyId}/${encodedMonth}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getReportDatesByProject(projectId: number | string, date?: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/reports/reportDatesByProject?projectId=${projectId}`;

    if (date) {
      url += `&date=${encodeURIComponent(date)}`;
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getProjectDates(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/projectdates/${projectId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    })
      .pipe(catchError(this.errorHandler));
  }

  getProjectYears(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/projectYears/${projectId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getProjectMonths(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/projectMonths/${projectId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getMonthlyReportsByProjectAndYear(projectId: number, month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/projectMonthlyReport`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token),
      params: {
        projectId: projectId.toString(),
        month: month.toString(),
        year: year.toString()
      }
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getMonthlyReportsMonths(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/monthlyReportsMonths`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getMonthlyReportsByMonthString(month: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month); // "12/2025" → "12%2F2025"

    const url = `${this.apiUrl}/api/reports/getMonthlyReportsByMonthString?month=${encodedMonth}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getMonthlyProjectReportsMonths(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/monthlyProjectReportsMonths`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getMonthlyProjectReportsByMonthString(month: string): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month); // shembull: "12/2025" → "12%2F2025"

    const url = `${this.apiUrl}/api/reports/getMonthlyProjectReportsByMonthString?month=${encodedMonth}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getUserDates(userId: number | string): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/userdates/${userId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getUserDailyReportsByMonthString(month: string, userId: string): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/getUserDailyReportsByMonthString?month=${month}&userId=${userId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  // calculateDailyNet(payload: any): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const url = `${this.apiUrl}/api/reports/calculate-daily-net`;

  //   return this.httpClient.post(url, payload, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(
  //     catchError(this.errorHandler)
  //   );
  // }
  calculateDailyNet(payload: any): Observable<any> {
    const token = localStorage.getItem('authToken');

    // Konvertojmë payload në query string
    const queryParams = new URLSearchParams();
    if (payload.employee_id) queryParams.set('employee_id', payload.employee_id);
    if (payload.working_hours != null) queryParams.set('working_hours', payload.working_hours.toString());
    if (payload.report_date) queryParams.set('report_date', payload.report_date);
    if (payload.status) queryParams.set('status', payload.status);
    if (payload.project_id) queryParams.set('project_id', payload.project_id);

    const url = `${this.apiUrl}/api/reports/calculate-daily-net?${queryParams.toString()}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  generateMonthlyReportForProject(project_id: number, month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/generateMonthlyProjectReport`;
    const body = { project_id, month, year };

    return this.httpClient.post(url, body, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getReportsByDateBySubs(date: string, subsId?: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/reports/getSubsReportsbyDate?date=${date}`;

    if (subsId) {
      url += `&subsId=${subsId}`;
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  generateMonthlyReportForAllUsers(month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/generateMonthlyReportAllUsers`;
    const body = { month, year };

    return this.httpClient.post(url, body, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  generateMonthlyReportForAllProjects(month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/generateMonthlyReportAllProjects`;
    const body = { month, year };

    return this.httpClient.post(url, body, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getMonthlyReportsByCompanyAndMonth(month: string, companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month); // "12/2025" → "12%2F2025"

    const url = `${this.apiUrl}/api/reports/getMonthlyReportsByCompanyAndMonth?month=${encodedMonth}&companyId=${companyId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getMonthlyReportsBySubsAndMonth(month: string, subsId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const encodedMonth = encodeURIComponent(month); // "12/2025" → "12%2F2025"

    const url = `${this.apiUrl}/api/reports/getMonthlyReportsBySubsAndMonth?month=${encodedMonth}&subsId=${subsId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================================================
  // 🔹 ERROR HANDLER
  // ===========================================================
  private errorHandler(httpErrorResponse: HttpErrorResponse) {
    return new Observable((observer: Observer<any>) => {
      observer.error(httpErrorResponse);
    });
  }

  getUsersWithoutTodayReportForManagers(managerId: number, reportDate: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/reports/users-without-today-report-others`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token),
      params: {
        manager_id: managerId,
        report_date: reportDate
      }
    }).pipe(catchError(this.errorHandler));
  }

  calculateDailyNetOther(payload: any): Observable<any> {
    const token = localStorage.getItem('authToken');

    const queryParams = new URLSearchParams();
    if (payload.employee_id) queryParams.set('employee_id', payload.employee_id);
    if (payload.working_hours != null) queryParams.set('working_hours', payload.working_hours.toString());
    if (payload.report_date) queryParams.set('report_date', payload.report_date);
    if (payload.status) queryParams.set('status', payload.status);

    const url = `${this.apiUrl}/api/reports/calculate-daily-net-other?${queryParams.toString()}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getReportsByProcessId(processId: number, userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/reportsByProcessId/${processId}?userId=${userId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getReportDatesByProcess(processId: number): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/processDates/${processId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getReportsByDateAndProcess(
    processId: number,
    date: string
  ): Observable<any> {

    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/reportsbyDatesAndByProcess?processId=${processId}&date=${date}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getReportById(reportId: number | string): Observable<any> {
    const token = localStorage.getItem('authToken');

    const url = `${this.apiUrl}/api/reports/getReportById/${reportId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

}