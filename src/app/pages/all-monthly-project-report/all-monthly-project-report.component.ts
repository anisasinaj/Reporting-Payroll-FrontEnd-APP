import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { Observable } from 'rxjs';
import { Location } from '@angular/common';
interface DailyReport {
  date: string;
  manager_name: string;
  project_name: string;
  work_process: string;
  description: string;
  volume: string | number;
  daily_net_salary: string | number;
}

@Component({
  selector: 'app-monthly-project-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './all-monthly-project-report.component.html',
})

export class AllMonthlyProjectReportComponent implements OnInit {
  monthlyProjectReports: any[] = [];
  monthlyReportId!: number;
  monthlyReport: any;
  dailyReport: any;
  paginatedReports: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 100;
  totalPages: number = 1;
  role: string = '';
  currentUserId: number = 0;
  loading: boolean = false;
  errorMsg: string = '';
  companyId: any;
  selectedMonth: any | null;
  daysInMonth: number[] = [];
  currentMonth = 0;
  currentYear = 0;
  hasNextMonthReport = true;
  hasPreviousMonthReport = true;
  constructor(private projectReprtService: ProjectReportService,
    private reportService: ReportService,
    private router: Router,
    private location: Location,
    private route: ActivatedRoute,) { }

  // ngOnInit(): void {
  //   const user = JSON.parse(localStorage.getItem('user') || '{}');
  //   this.role = (user.role || '').toLowerCase();
  //   this.currentUserId = user?.user_id || 0;
  //   this.loadMonthlyReports();
  // }

  // loadMonthlyReports() {
  //   this.loading = true;
  //   let obs;

  //   if (this.role === 'administrator' || this.role === 'hr' || this.role === 'hrmanagement') {
  //     obs = this.projectReprtService.getAllMonthlyProjectReports();

  //   } else if (this.role === 'manager') {
  //     obs = this.projectReprtService.getMonthlyProjectReportsByManager(this.currentUserId);
  //   }

  //   obs?.subscribe({
  //     next: (res: any) => {
  //       this.monthlyProjectReports = res.reports || [];
  //       console.log("res", res)
  //       this.updatePagination();
  //       this.loading = false;
  //     },
  //     error: (err) => {
  //       console.error(err);
  //       // this.errorMsg = 'Failed to load monthly reports';
  //       this.loading = false;
  //     },
  //   });
  // }
  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || 0;
    this.companyId = user?.company_id || null;
    // this.loadMonthlyReports();

    // Merr muajin nga query params
    this.route.queryParams.subscribe(params => {
      this.selectedMonth = params['month']; // pritet formati "MM/YYYY"

      if (this.selectedMonth) {
        const [month, year] = this.selectedMonth.split('/').map(Number);
        this.currentMonth = month;
        this.currentYear = year;

        this.loadMonthlyProjectReports(this.selectedMonth);
      } else {
        // Nëse nuk ka month, mund të marrësh të gjithë raportet
        this.loadMonthlyProjectReports();
      }
    });
  }

  loadMonthlyProjectReports(month?: string) {
    this.loading = true;
    this.errorMsg = '';
    let obs: Observable<any> | undefined;


    if (month) {
      const formattedMonth = this.formatMonthForBackend(month);
      if (!formattedMonth) {
        this.loading = false;
        return;
      }

      obs = this.reportService.getMonthlyProjectReportsByMonthString(formattedMonth);

    } else {
      // Pa muaj të specifikuar, merr të gjitha raportet sipas role
      if (this.role === 'administrator' || this.role === 'hr' || this.role === 'hrmanagement') {
        obs = this.projectReprtService.getAllMonthlyProjectReports();
      } else if (this.role === 'manager' || this.role === 'admmanager') {
        obs = this.projectReprtService.getMonthlyProjectReportsByManager(this.currentUserId);
      }
    }

    obs?.subscribe({
      next: (res: any) => {
        if (res.success !== false) {
          this.monthlyProjectReports = res.reports || [];
          if (res.daysInMonth) {
            this.daysInMonth = Array.from({ length: res.daysInMonth }, (_, i) => i + 1);
          }
          console.log("this.monthlyProjectReports", this.monthlyProjectReports);
          this.updatePagination();
          if (this.currentMonth && this.currentYear) {
            this.checkNextMonthHasReports(this.currentMonth, this.currentYear);
            this.checkPreviousMonthHasReports(this.currentMonth, this.currentYear);
          }
        } else {
          this.monthlyProjectReports = [];
          this.errorMsg = res.message || 'No reports found';
        }
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.monthlyProjectReports = [];
        this.hasNextMonthReport = false;
        this.hasPreviousMonthReport = false;
        this.errorMsg = 'Failed to load monthly project reports';
        this.loading = false;
      }
    });
  }

  formatMonthForBackend(monthLabel: string): string {
    if (!monthLabel) return '';

    if (/^\d{1,2}\/\d{4}$/.test(monthLabel)) {
      return monthLabel;
    }

    const parts = monthLabel.trim().split(' ');
    if (parts.length < 2) return '';

    const monthName = parts[0].trim();
    const year = parts[1].trim();

    const months: { [key: string]: number } = {
      'Janar': 1, 'Shkurt': 2, 'Mars': 3, 'Prill': 4, 'Maj': 5, 'Qershor': 6,
      'Korrik': 7, 'Gusht': 8, 'Shtator': 9, 'Tetor': 10, 'Nëntor': 11, 'Dhjetor': 12
    };

    const monthNumber = months[monthName];
    if (!monthNumber || !year) return '';

    return `${monthNumber}/${year}`;
  }

  getTotal(dailyNetArray: number[]): number {
    return dailyNetArray.reduce((sum, val) => sum + (val || 0), 0);
  }

  // Search + Pagination
  updatePagination() {
    let filtered = this.monthlyProjectReports;
    if (this.searchText) {
      const text = this.searchText.toLowerCase();
      filtered = filtered.filter(
        r =>
          r.employee?.name?.toLowerCase().includes(text) ||
          r.manager?.name?.toLowerCase().includes(text) ||
          r.project?.name?.toLowerCase().includes(text)
      );
    }

    this.totalPages = Math.ceil(filtered.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedReports = filtered.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }
  loadMonthlyReport(monthlyReportId: any) {
    this.projectReprtService.getMonthlyProjectReport(monthlyReportId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.monthlyReport = res.monthlyReport;
          this.dailyReport = res.dailyReports || [];
        } else {
          alert(res.message || 'Monthly report not found');
        }
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        alert('Error loading monthly report');
        this.loading = false;
      },
    });
  }
  // Export për raport individual
  exportMonthlyReportExcel(monthlyReportId: number): void {
    this.projectReprtService.getMonthlyProjectReport(monthlyReportId).subscribe({
      next: (res: any) => {
        if (!res.success) {
          alert(res.message || 'Failed to fetch monthly report');
          return;
        }

        const { monthlyReport, dailyReports } = res;

        // Përgatisim të dhënat për Excel
        const wsData: any[] = [
          ['Monthly Report'],
          ['Project', monthlyReport.project?.name || ''],
          ['Month/Year', `${monthlyReport.month}/${monthlyReport.year}`],
          [],
          ['Date', 'Manager', 'Work Process', 'Description', 'Volume', 'Net Salary'],
        ];

        dailyReports.forEach((r: any) => {
          wsData.push([
            new Date(r.date).toLocaleDateString('en-GB'),
            r.manager_name || '',
            r.work_process || '',
            r.description || '',
            r.volume || '',
            r.daily_net_salary || '',
          ]);
        });

        // Shtojmë totalin në fund
        wsData.push([]);
        wsData.push(['', '', '', '', 'Total Volume', monthlyReport.total_volume || '']);
        wsData.push(['', '', '', '', 'Total Salary', monthlyReport.total_monthly_salary || '']);

        // Krijojmë fletën Excel
        const worksheet = XLSX.utils.aoa_to_sheet(wsData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Project Report');

        // Eksporto në file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const filename = `Monthly_Report_${monthlyReport.project?.name || 'Project'}_${monthlyReport.month}_${monthlyReport.year}.xlsx`;
        saveAs(blob, filename);
      },
      error: (err) => {
        console.error('Error fetching monthly report:', err);
        alert('Error generating Excel file');
      },
    });
  }


  exportMonthlyReportPDF(monthlyReportId: number): void {
    this.loadMonthlyReport(monthlyReportId);

    const doc = new jsPDF();
    const projectName = this.monthlyReport.project?.name || 'Project';
    const month = this.monthlyReport.month;
    const year = this.monthlyReport.year;
    const total_monthly_salary = this.monthlyReport.total_monthly_salary;
    let startY = 35; // default, mbi tabelë

    doc.setFontSize(16);
    doc.text(`Project Name: ${projectName}`, 14, 15);

    doc.setFontSize(14);
    doc.text(`Month: ${month} / ${year}`, 14, 25);

    // Duhet para tabelës — Y duhet < 35
    doc.text(`Total Monthly Salary: ${total_monthly_salary}`, 14, 30);
    const body = this.dailyReport.map((r: DailyReport) => [
      new Date(r.date).toLocaleDateString(),
      r.manager_name,
      r.project_name,
      r.work_process,
      r.description,
      r.volume,
      r.daily_net_salary,
    ]);

    autoTable(doc, {
      startY: 35, // tabela fillon këtu
      head: [['Date', 'Manager', 'Project', 'Work Process', 'Description', 'Volume', 'Daily Net Salary']],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    doc.save(`Monthly_Report_${projectName}_${month}_${year}.pdf`);
  }

  deleteMonthlyReport(monthlyReportId: number) {
    if (!confirm('Are you sure you want to delete this report?')) return;

    this.projectReprtService.deleteMonthlyProjectReport(monthlyReportId).subscribe({
      next: (res) => {
        console.log('Report deleted', res);
        this.loadMonthlyProjectReports(this.selectedMonth);
      },
      error: (err) => console.error(err)
    });
  }
  // goToPreviousMonth() {
  //   if (!this.currentMonth || !this.currentYear) return;

  //   let month = this.currentMonth - 1;
  //   let year = this.currentYear;

  //   if (month < 1) {
  //     month = 12;
  //     year -= 1;
  //   }

  //   this.currentMonth = month;
  //   this.currentYear = year;

  //   const monthStr = `${month}/${year}`;
  //   this.loadMonthlyProjectReports(monthStr);
  //   this.updateQueryParams(monthStr);
  // }

  // goToNextMonth() {
  //   if (!this.currentMonth || !this.currentYear) return;

  //   let month = this.currentMonth + 1;
  //   let year = this.currentYear;

  //   if (month > 12) {
  //     month = 1;
  //     year += 1;
  //   }

  //   this.currentMonth = month;
  //   this.currentYear = year;

  //   const monthStr = `${month}/${year}`;
  //   this.loadMonthlyProjectReports(monthStr);
  //   this.updateQueryParams(monthStr);
  // }
  goToPreviousMonth() {
    if (!this.currentMonth || !this.currentYear || !this.hasPreviousMonthReport) return;

    const prev = this.getPreviousMonth(this.currentMonth, this.currentYear);
    const [m, y] = prev.split('/').map(Number);

    this.currentMonth = m;
    this.currentYear = y;

    this.loadMonthlyProjectReports(prev);
    this.updateQueryParams(prev);
  }

  goToNextMonth() {
    if (!this.currentMonth || !this.currentYear || !this.hasNextMonthReport) return;

    const next = this.getNextMonth(this.currentMonth, this.currentYear);
    const [m, y] = next.split('/').map(Number);

    this.currentMonth = m;
    this.currentYear = y;

    this.loadMonthlyProjectReports(next);
    this.updateQueryParams(next);
  }

  // Opsionale: ndryshon URL pa rifreskuar faqen
  private updateQueryParams(month: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { month: month },
      queryParamsHandling: 'merge',
    });
  }
  private getNextMonth(month: number, year: number): string {
    let m = month + 1;
    let y = year;

    if (m > 12) {
      m = 1;
      y++;
    }
    return `${m}/${y}`;
  }

  private getPreviousMonth(month: number, year: number): string {
    let m = month - 1;
    let y = year;

    if (m < 1) {
      m = 12;
      y--;
    }
    return `${m}/${y}`;
  }
  private checkNextMonthHasReports(month: number, year: number) {
    const nextMonth = this.getNextMonth(month, year);

    this.reportService
      .getMonthlyProjectReportsByMonthString(nextMonth)
      .subscribe({
        next: (res: any) => {
          const reports = res.reports || [];
          this.hasNextMonthReport = reports.length > 0;
        },
        error: () => {
          this.hasNextMonthReport = false;
        }
      });
  }
  private checkPreviousMonthHasReports(month: number, year: number) {
    const prevMonth = this.getPreviousMonth(month, year);

    this.reportService
      .getMonthlyProjectReportsByMonthString(prevMonth)
      .subscribe({
        next: (res: any) => {
          const reports = res.reports || [];
          this.hasPreviousMonthReport = reports.length > 0;
        },
        error: () => {
          this.hasPreviousMonthReport = false;
        }
      });
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
