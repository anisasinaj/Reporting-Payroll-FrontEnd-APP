import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Route, Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CurrencyService } from '../../services/currencyService/currency.service';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
import { ProcessService } from '../../services/processService/process.service';
@Component({
  selector: 'app-process-reports-dettail',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './process-reports-dettail.component.html',
})
export class ProcessReportsDettailComponent {

  processId!: number;

  // ===== LISTA ME DITA =====
  reportDates: any[] = [];
  paginatedReportDates: any[] = [];

  // ===== RAPORTET E DITES =====
  reports: any[] = [];

  // ===== PAGINATION =====
  currentPage = 1;
  pageSize = 100;
  totalPages = 0;

  // ===== STATE =====
  loading = false;
  errorMsg = '';

  // ===== USER =====
  role: string | null = localStorage.getItem('role');
  currentUserId: number | null = null;

  constructor(private reportService: ReportService,
    private route: ActivatedRoute

  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const date = params['date'];
      const processId = params['processId'];
      this.processId = processId ? Number(processId) : Number(localStorage.getItem('processId'));

      if (date) {
        this.loadReportsByDate(date);
      }
    });

    const userId = localStorage.getItem('userId');
    this.currentUserId = userId ? Number(userId) : null;
  }



  // ===============================
  // 🔹 PAGINATION
  // ===============================
  setPagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedReportDates = this.reportDates.slice(start, end);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.setPagination();
  }

  // ===============================
  // 🔹 VIEW RAPORTET PER DITE + PROCESS
  // ===============================
  loadReportsByDate(reportDate: string): void {
    this.loading = true;
    this.reports = [];

    this.reportService
      .getReportsByDateAndProcess(this.processId, reportDate)
      .subscribe({
        next: (res: any) => {
          // ✅ Raportet janë në res.reports
          this.reports = res.reports || [];
          console.log(" this.reports", this.reports);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMsg = 'Failed to load reports for selected date';
        }
      });
  }


  // ===============================
  // 🔹 HELPER (opsional)
  // ===============================
  hasReports(day: any): boolean {
    return (
      day.total_daily_salary ||
      day.total_daily_volume ||
      day.daily_completion_percentage
    );
  }
}
