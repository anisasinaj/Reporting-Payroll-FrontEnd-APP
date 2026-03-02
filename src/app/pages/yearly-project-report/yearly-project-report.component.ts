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
  selector: 'app-yearly-project-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './yearly-project-report.component.html',
})

export class YearlyProjectReportComponent implements OnInit {
  projectId!: number;
  year!: number;
  month!: number;

  monthlyProjectReports: any[] = [];
  paginatedReports: any[] = [];

  loading: boolean = false;
  errorMsg: string = "";

  searchText: string = "";

  // Pagination
  currentPage: number = 1;
  pageSize: number = 100;
  totalPages: number = 1;

  role: string = localStorage.getItem("role") || "";

  constructor(private projectReprtService: ProjectReportService,
    private route: ActivatedRoute,
    private router: Router,
    private reportService: ReportService,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.projectId = +params['projectId'];
      this.year = +params['year'];
      this.month = +params['month'];   // ➜ SHTO KËTË

      if (this.projectId && this.year && this.month) {
        this.loadMonthlyReports();
      } else {
        this.errorMsg = "Invalid project, year, or month!";
      }
    });
  }

  // ==========================
  //    Load Data From API
  // ==========================
  loadMonthlyReports() {
    this.loading = true;
    this.errorMsg = "";

    this.reportService.getMonthlyReportsByProjectAndYear(this.projectId, this.month, this.year)
      .subscribe({
        next: (res: any) => {
          if (res.success && res.reports) {
            console.log()
            this.monthlyProjectReports = res.reports;
            this.updatePagination();
          } else {
            this.monthlyProjectReports = [];
          }
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;

          if (error.status === 403) {
            // 🚫 Forbidden → ridrejtim
            this.router.navigate(['/dashboard/']);
          } else {
            console.error(error);
            this.errorMsg = error.error?.message || 'Error loading monthly reports';
          }
        }
      });
  }

  // ==========================
  //       Pagination
  // ==========================
  updatePagination() {
    const filtered = this.filterData();

    this.totalPages = Math.ceil(filtered.length / this.pageSize);

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages || 1;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;

    this.paginatedReports = filtered.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // ==========================
  //       Search Filter
  // ==========================
  filterData() {
    if (!this.searchText.trim()) return this.monthlyProjectReports;

    const txt = this.searchText.toLowerCase();

    return this.monthlyProjectReports.filter(r =>
      (r.project?.name || '').toLowerCase().includes(txt) ||
      (r.manager?.name || '').toLowerCase().includes(txt) ||
      (r.month?.toString() || '').includes(txt) ||
      (r.year?.toString() || '').includes(txt)
    );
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


  // exportMonthlyReportPDF(monthlyReportId: number): void {
  //   this.loadMonthlyReport(monthlyReportId);

  //   const doc = new jsPDF();
  //   const projectName = this.monthlyReport.project?.name || 'Project';
  //   const month = this.monthlyReport.month;
  //   const year = this.monthlyReport.year;
  //   const total_monthly_salary = this.monthlyReport.total_monthly_salary;
  //   let startY = 35; // default, mbi tabelë

  //   doc.setFontSize(16);
  //   doc.text(`Project Name: ${projectName}`, 14, 15);

  //   doc.setFontSize(14);
  //   doc.text(`Month: ${month} / ${year}`, 14, 25);

  //   // Duhet para tabelës — Y duhet < 35
  //   doc.text(`Total Monthly Salary: ${total_monthly_salary}`, 14, 30);
  //   const body = this.dailyReport.map((r: DailyReport) => [
  //     new Date(r.date).toLocaleDateString(),
  //     r.manager_name,
  //     r.project_name,
  //     r.work_process,
  //     r.description,
  //     r.volume,
  //     r.daily_net_salary,
  //   ]);

  //   autoTable(doc, {
  //     startY: 35, // tabela fillon këtu
  //     head: [['Date', 'Manager', 'Project', 'Work Process', 'Description', 'Volume', 'Daily Net Salary']],
  //     body: body,
  //     styles: { fontSize: 10 },
  //     headStyles: { fillColor: [100, 149, 237] },
  //   });

  //   doc.save(`Monthly_Report_${projectName}_${month}_${year}.pdf`);
  // }

  deleteMonthlyReport(monthlyReportId: number) {
    if (!confirm('Are you sure you want to delete this report?')) return;

    this.projectReprtService.deleteMonthlyProjectReport(monthlyReportId).subscribe({
      next: (res) => {
        console.log('report deleted', res);
        this.loadMonthlyReports();
      },
      error: (err) => console.error(err)
    });
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
