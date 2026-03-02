import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import JSZip from 'jszip';
import { ChangeDetectorRef, NgZone } from '@angular/core';
import * as FileSaver from 'file-saver';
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
  selector: 'app-monthly-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './all-monthly-report.component.html',
})

export class AllMonthlyReportComponent implements OnInit {
  monthlyReports: any[] = [];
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
  currentUserSubsId: any;
  selectedMonth: any | null;
  daysInMonth: number[] = [];
  currentMonth = 0;
  currentYear = 0;
  hasNextMonthReport = true;
  hasPreviousMonthReport = true;
  zipProgressText: string = '';
  pageLoading: boolean = false;   // për load raportesh

  constructor(private reportService: ReportService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private location: Location
  ) { }

  ngOnInit(): void {
    // Merr muajin nga query params
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';
    this.companyId = user?.company_id || null;
    this.currentUserSubsId = user?.subs_id || '';
    if (this.role === "employee") {
      this.loadMonthlyReportsByUser();
    }
    this.route.queryParams.subscribe(params => {
      this.selectedMonth = params['month']; // pritet formati "MM/YYYY"

      if (this.selectedMonth) {
        const [month, year] = this.selectedMonth.split('/').map(Number);
        this.currentMonth = month;
        this.currentYear = year;

        // this.loadMonthlyReports(this.selectedMonth);
        // nese eshte general manager -> shiko by company
        if (this.role === "generalmanager") {
          this.loadMonthlyReportsByCompany(this.selectedMonth, this.companyId);
        } 
        if (this.role === "countrymanager") {
          this.loadMonthlyReportsBySubs(this.selectedMonth, this.currentUserSubsId);
        }
        else {
          this.loadMonthlyReports(this.selectedMonth);
        }
      }
    });
  }
  loadMonthlyReports(month: string) {
    if (!month) return;

    this.loading = true;
    this.errorMsg = '';
    // Merr raportet nga backend për muajin e specifikuar
    this.reportService.getMonthlyReportsByMonthString(month).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.monthlyReports = res.reports || [];
          console.log("this.monthlyReports", this.monthlyReports)
          // krijon array ditësh në muaj
          this.daysInMonth = Array.from({ length: res.daysInMonth || 0 }, (_, i) => i + 1);
          this.updatePagination();
          if (this.currentMonth && this.currentYear) {
            this.checkNextMonthHasReports(this.currentMonth, this.currentYear);
            this.checkPreviousMonthHasReports(this.currentMonth, this.currentYear);
          }
        } else {
          this.monthlyReports = [];
          this.errorMsg = res.message || 'No reports found';
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('HTTP error', err);
        this.monthlyReports = [];
        this.hasNextMonthReport = false;
        this.hasPreviousMonthReport = false;
        this.errorMsg = 'Failed to load monthly reports';
        this.loading = false;
      }
    });
  }

  loadMonthlyReportsByCompany(month: string, companyId: number) {
    if (!month) return;

    this.loading = true;
    this.errorMsg = '';

    this.reportService.getMonthlyReportsByCompanyAndMonth(month, companyId)
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.monthlyReports = res.reports || [];
            console.log("this.monthlyReports", this.monthlyReports)

            // krijon array ditësh në muaj
            this.daysInMonth = Array.from({ length: res.daysInMonth || 0 }, (_, i) => i + 1);
            this.updatePagination();

            if (this.currentMonth && this.currentYear) {
              this.checkNextMonthHasReports(this.currentMonth, this.currentYear);
              this.checkPreviousMonthHasReports(this.currentMonth, this.currentYear);
            }
          } else {
            this.monthlyReports = [];
            this.errorMsg = res.message || 'No reports found';
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('HTTP error', err);
          this.monthlyReports = [];
          this.hasNextMonthReport = false;
          this.hasPreviousMonthReport = false;
          this.errorMsg = 'Failed to load monthly reports';
          this.loading = false;
        }
      });
  }
  loadMonthlyReportsBySubs(month: string, subsId: number) {
    if (!month) return;

    this.loading = true;
    this.errorMsg = '';

    this.reportService.getMonthlyReportsBySubsAndMonth(month, subsId)
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.monthlyReports = res.reports || [];
            console.log("this.monthlyReports", this.monthlyReports);

            // krijon array ditësh në muaj
            this.daysInMonth = Array.from({ length: res.daysInMonth || 0 }, (_, i) => i + 1);
            this.updatePagination();

            if (this.currentMonth && this.currentYear) {
              this.checkNextMonthHasReports(this.currentMonth, this.currentYear);
              this.checkPreviousMonthHasReports(this.currentMonth, this.currentYear);
            }
          } else {
            this.monthlyReports = [];
            this.errorMsg = res.message || 'No reports found';
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('HTTP error', err);
          this.monthlyReports = [];
          this.hasNextMonthReport = false;
          this.hasPreviousMonthReport = false;
          this.errorMsg = 'Failed to load monthly reports';
          this.loading = false;
        }
      });
  }

  //   ngOnInit(): void {
  //     // Merr muajin nga query params
  //    const user = JSON.parse(localStorage.getItem('user') || '{}');
  //     this.role = (user.role || '').toLowerCase();
  //     this.currentUserId = user?.user_id || 0;
  //     this.companyId = user?.company_id || null;
  //     this.loadMonthlyReports();
  //   }

  //   loadMonthlyReports() {
  //     this.loading = true;
  //     let obs;

  //     if (this.role === 'administrator' || this.role === 'hr' || this.role  === 'hrmanagement' || this.role === 'coo' || this.role === 'cfo') {
  //       obs = this.reportService.getAllMonthlyReports();

  //     } else if (this.role === 'manager') {
  //       obs = this.reportService.getMonthlyReportsByManager(this.currentUserId);
  //     } else if (this.role === 'employee') {
  //       obs = this.reportService.getMonthlyReportsByUser(this.currentUserId);
  //     }else if (this.role === 'generalmanager') {
  //       obs = this.reportService.getMonthlyReportsByCompany(this.companyId);
  // =======
  //     this.currentUserId = user?.user_id || '';
  //     if (this.role === "employee") {
  //       this.loadMonthlyReportsByUser();
  // >>>>>>> origin/main
  //     }
  //     this.route.queryParams.subscribe(params => {
  //       this.selectedMonth = params['month']; // pritet formati "MM/YYYY"

  //       if (this.selectedMonth) {
  //         const [month, year] = this.selectedMonth.split('/').map(Number);
  //         this.currentMonth = month;
  //         this.currentYear = year;

  //         this.loadMonthlyReports(this.selectedMonth);
  //       }
  //     });
  //   }
  // loadMonthlyReports(month: string) {
  //   if (!month) return;

  //   this.loading = true;
  //   this.errorMsg = '';

  //   // Merr raportet nga backend për muajin e specifikuar
  //   this.reportService.getMonthlyReportsByMonthString(month).subscribe({
  //     next: (res: any) => {
  //       if (res.success) {
  //         this.monthlyReports = res.reports || [];
  //         console.log("this.monthlyReports", this.monthlyReports)
  //         // krijon array ditësh në muaj
  //         this.daysInMonth = Array.from({ length: res.daysInMonth || 0 }, (_, i) => i + 1);
  //         this.updatePagination();
  //       } else {
  //         this.monthlyReports = [];
  //         this.errorMsg = res.message || 'No reports found';
  //       }
  //       this.loading = false;
  //     },
  //     error: (err) => {
  //       console.error('HTTP error', err);
  //       this.monthlyReports = [];
  //       this.errorMsg = 'Failed to load monthly reports';
  //       this.loading = false;
  //     }
  //   });
  // }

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
  loadMonthlyReportsByUser() {


    this.loading = true;
    this.errorMsg = '';
    console.log("this.currentUserId", this.currentUserId)
    this.reportService.getMonthlyReportsByUser(this.currentUserId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.monthlyReports = res.reports || [];
          console.log("monthlyReportsByUser:", this.monthlyReports);

          // ditët e muajit
          this.daysInMonth = Array.from(
            { length: res.daysInMonth || 0 },
            (_, i) => i + 1
          );

          this.updatePagination();
        } else {
          this.monthlyReports = [];
          this.errorMsg = res.message || 'No reports found';
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('HTTP error', err);
        this.monthlyReports = [];
        this.errorMsg = 'Failed to load monthly reports';
        this.loading = false;
      }
    });
  }
  // Search + Pagination
  updatePagination() {
    let filtered = this.monthlyReports;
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
    this.reportService.getMonthlyReport(monthlyReportId).subscribe({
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
    this.reportService.getMonthlyReport(monthlyReportId).subscribe({
      next: (res: any) => {
        if (!res.success) {
          alert(res.message || 'Failed to fetch monthly report');
          return;
        }

        const { monthlyReport, dailyReports } = res;

        // Përgatisim të dhënat për Excel
        const wsData: any[] = [
          ['Monthly Report'],
          ['Employee', monthlyReport.employee?.name || ''],
          ['Month/Year', `${monthlyReport.month}/${monthlyReport.year}`],
          [],
          ['Date', 'Project', 'Manager', 'Work Process', 'Description', 'Volume', 'Net Salary'],
        ];

        this.dailyReport.forEach((report: any) => {
          const d = new Date(report.date);

          // detyro muajin e raportit
          d.setMonth(this.monthlyReport.month - 1);

          wsData.push([
            d.toLocaleDateString('en-GB'),
            report.daily_net_salary_eur ?? '',
            report.exchange_rate ?? '',
            report.daily_net_salary ?? '',
            report.project_name || '',
            report.manager_name || '',
            report.description || '',
            report.work_process || '',
            report.volume ?? ''
          ]);
        });


        // Shtojmë totalin në fund
        wsData.push([]);
        wsData.push(['', '', '', '', 'Total Volume', monthlyReport.total_volume || '']);
        wsData.push(['', '', '', '', 'Total Salary', monthlyReport.total_daily_salary || '']);

        // Krijojmë fletën Excel
        const worksheet = XLSX.utils.aoa_to_sheet(wsData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Report');

        // Eksporto në file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        const filename = `Monthly_Report_${monthlyReport.employee?.name || 'Employee'}_${monthlyReport.month}_${monthlyReport.year}.xlsx`;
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
    const employeeName = this.monthlyReport.employee?.name || 'Employee';
    const month = this.monthlyReport.month;
    const year = this.monthlyReport.year;

    doc.setFontSize(16);
    doc.text(`Employee Name: ${employeeName}`, 14, 15);
    doc.setFontSize(14);
    doc.text(`Month: ${month} / ${year}`, 14, 25);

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
      startY: 35,
      head: [['Date', 'Manager', 'Project', 'Work Process', 'Description', 'Volume', 'Daily Net Salary']],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] }, // header color
    });

    doc.save(`Monthly_Report_${employeeName}_${month}_${year}.pdf`);
  }

  deleteMonthlyReport(monthlyReportId: number) {
    if (!confirm('Are you sure you want to delete this Monthly Report?')) return;

    this.reportService.deleteMonthlyReport(monthlyReportId).subscribe({
      next: (res) => {
        console.log('Monthly Report deleted', res);
        this.loadMonthlyReports(this.selectedMonth);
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
  //   this.loadMonthlyReports(monthStr);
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
  //   this.loadMonthlyReports(monthStr);
  //   this.updateQueryParams(monthStr);
  // }
  goToPreviousMonth() {
    if (!this.currentMonth || !this.currentYear || !this.hasPreviousMonthReport) return;

    const prev = this.getPreviousMonth(this.currentMonth, this.currentYear);
    const [m, y] = prev.split('/').map(Number);

    this.currentMonth = m;
    this.currentYear = y;

    this.loadMonthlyReports(prev);
    this.updateQueryParams(prev);
  }

  goToNextMonth() {
    if (!this.currentMonth || !this.currentYear || !this.hasNextMonthReport) return;

    const next = this.getNextMonth(this.currentMonth, this.currentYear);
    const [m, y] = next.split('/').map(Number);

    this.currentMonth = m;
    this.currentYear = y;

    this.loadMonthlyReports(next);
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

    this.reportService.getMonthlyReportsByMonthString(nextMonth).subscribe({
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

    this.reportService.getMonthlyReportsByMonthString(prevMonth).subscribe({
      next: (res: any) => {
        const reports = res.reports || [];
        this.hasPreviousMonthReport = reports.length > 0;
      },
      error: () => {
        this.hasPreviousMonthReport = false;
      }
    });
  }
  async exportAllMonthlyReportsZip(): Promise<void> {
    if (!this.monthlyReports || this.monthlyReports.length === 0) {
      alert('No monthly reports to export');
      return;
    }

    // 🟢 1. AKTIVIZO OVERLAY
    this.pageLoading = true;
    this.zipProgressText = 'Preparing download…';

    // 🔥 DETYRO RENDER
    this.cdr.detectChanges();

    // ⏱️ lejo browser-in të vizatojë UI
    await new Promise(resolve => setTimeout(resolve, 50));

    // 🟠 2. HEAVY WORK JASHTË ANGULAR
    this.ngZone.runOutsideAngular(async () => {
      try {
        const zip = new JSZip();
        const folderName = `Monthly_Reports_${this.currentMonth}_${this.currentYear}`;
        const folder = zip.folder(folderName);
        if (!folder) return;

        let index = 0;

        for (const report of this.monthlyReports) {
          index++;

          // 🟡 përditëso UI nga Angular
          this.ngZone.run(() => {
            this.zipProgressText =
              `${index} / ${this.monthlyReports.length} reports processed`;
            this.cdr.detectChanges();
          });

          const res: any = await this.reportService
            .getMonthlyReport(report.monthly_report_id)
            .toPromise();

          if (!res?.success) continue;

          const { monthlyReport, dailyReports } = res;

          const wsData: any[] = [
            ['Monthly Report'],
            ['Employee', monthlyReport.employee?.name || ''],
            ['Month/Year', `${monthlyReport.month}/${monthlyReport.year}`],
            [],
            ['Date', 'Project', 'Manager', 'Work Process', 'Description', 'Volume', 'Net Salary'],
          ];

          dailyReports.forEach((r: any) => {
            wsData.push([
              new Date(r.date).toLocaleDateString('en-GB'),
              r.project_name || '',
              r.manager_name || '',
              r.work_process || '',
              r.description || '',
              r.volume !== null && r.volume !== undefined ? Number(r.volume) : 0,
              r.daily_net_salary !== null && r.daily_net_salary !== undefined
                ? Number(r.daily_net_salary)
                : 0,
            ]);
          });

          const worksheet = XLSX.utils.aoa_to_sheet(wsData);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Report');

          const excelBuffer = XLSX.write(workbook, {
            bookType: 'xlsx',
            type: 'array',
          });

          const safeName = (monthlyReport.employee?.name || 'Employee')
            .replace(/[^a-z0-9]/gi, '_');

          const filename =
            `Monthly_Report_${safeName}_${monthlyReport.month}_${monthlyReport.year}.xlsx`;

          folder.file(filename, excelBuffer);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // 🟢 3. KTHEHU NË ANGULAR
        this.ngZone.run(() => {
          saveAs(zipBlob, `${folderName}.zip`);

          this.zipProgressText = 'Downloaded ✅';
          this.cdr.detectChanges();

          setTimeout(() => {
            this.pageLoading = false;
            this.zipProgressText = '';
            this.cdr.detectChanges();
          }, 1500);
        });

      } catch (err) {
        console.error(err);
        this.ngZone.run(() => {
          this.pageLoading = false;
          this.zipProgressText = '';
          this.cdr.detectChanges();
          alert('Error generating ZIP');
        });
      }
    });
  }


  exportMonthlySalaryExcel(): void {
    if (!this.monthlyReports || this.monthlyReports.length === 0) {
      return;
    }

    const month = this.monthlyReports[0].month;
    const year = this.monthlyReports[0].year;

    // Titulli
    const titleRow = [
      [`Raporti mujor për: ${month}/${year}`]
    ];

    // Header
    const headerRow = [
      ['Employee', 'Total Monthly Salary with Benefits']
    ];

    // Data
    const dataRows = this.monthlyReports.map(r => [
      r.employee?.name || '-',
      r.total_salary_with_benefits || 0
    ]);

    const worksheetData = [
      ...titleRow,
      [],
      ...headerRow,
      ...dataRows
    ];

    const worksheet: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Merge titullin në 2 kolona
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }
    ];

    // Gjerësia e kolonave
    worksheet['!cols'] = [
      { wch: 30 },
      { wch: 35 }
    ];

    const workbook: XLSX.WorkBook = {
      Sheets: { 'Monthly Report': worksheet },
      SheetNames: ['Monthly Report']
    };

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob(
      [excelBuffer],
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' }
    );

    saveAs(blob, `Monthly_Salary_Report_${month}_${year}.xlsx`);
  }

  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }


}
