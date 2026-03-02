import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import { Location } from '@angular/common';
@Component({
  selector: 'app-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './reports.component.html',
})
export class ReportsComponent {
  reportDates: any[] = []; // Array me datat e raporteve (YYYY-MM-DD)
  reportsForSelectedDate: any[] = [];
  selectedDate: string | null = null;
  // Pagination variables
  currentPage: number = 1;
  pageSize: number = 100; // 25 raporte për faqe
  totalPages: number = 1;
  paginatedReports: any[] = [];
  paginatedReportDates: any[] = [];
  role: string = '';
  currentUserId: number = 0;

  constructor(private reportService: ReportService, private router: Router,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';
    this.loadReportDates();
  }

  // Për momentin, simulojmë datat; më vonë mund të merret nga backend
  // loadReportDates() {
  //   this.reportService.getReportDates().subscribe(
  //     (res: any) => {
  //       if (res.success) {
  //         this.reportDates = res.reportDates; // marrim vetëm datat unike
  //       } else {
  //         console.warn('No report dates found');
  //       }
  //     },
  //     err => console.error(err)
  //   );
  // }

  // viewReports(date: string) {
  //   // ruaj date në query param ose state
  //   this.router.navigate(['/dashboard/reportdettail'], { queryParams: { date } });
  // }

  loadReportDates() {
    this.reportService.getReportDates().subscribe(
      (res: any) => {
        if (res.success) {
          this.reportDates = res.reportDates;
          this.totalPages = Math.ceil(this.reportDates.length / this.pageSize);
          this.updatePagination();
        }
      },
      err => console.error(err)
    );
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedReportDates = this.reportDates.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  viewReports(date: string) {
    this.router.navigate(['/dashboard/reportdettail'], { queryParams: { date } });
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
