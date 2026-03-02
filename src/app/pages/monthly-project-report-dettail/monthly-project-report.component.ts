import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { Location } from '@angular/common';
@Component({
  selector: 'app-monthly-report',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './monthly-project-report.component.html',
})
export class MonthlyProjectReportComponent {
  monthlyProjectReportId!: number;
  monthlyReport: any;
  dailyReports: any[] = [];
  loading = true;
  currentProjectId!: number;
  nextProjectId: number | null = null;
  previousProjectId: number | null = null;
  role: string = '';
  constructor(private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private projectReprtService: ProjectReportService,
    private location: Location) { }

  ngOnInit(): void {

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.route.paramMap.subscribe(params => {
      this.currentProjectId = Number(params.get('id'));
      this.monthlyProjectReportId = Number(this.route.snapshot.paramMap.get('id'));
      this.loadMonthlyReport();
      this.loadProjectNavigation();
    });
    // this.monthlyProjectReportId = Number(this.route.snapshot.paramMap.get('id'));
    // this.loadMonthlyReport();
  }

  loadMonthlyReport() {
    this.projectReprtService.getMonthlyProjectReport(this.monthlyProjectReportId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.monthlyReport = res.monthlyReport;
          this.dailyReports = res.dailyReports || [];
          console.log("this.monthlyReport", this.monthlyReport)
          console.log("this.dailyReports", this.dailyReports)
        } else {
          alert(res.message || 'Monthly report not found');
        }
        this.loading = false;
      },
      error: (err) => {
        if (err.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error(err);
          alert('Error loading monthly report');
        }
        this.loading = false;
      },
    });
  }
  exportMonthlyReportExcel(): void {
    if (!this.dailyReports || this.dailyReports.length === 0) return;

    const wsData: any[] = [
      [`Monthly Report for ${this.monthlyReport?.project?.name || ''} - ${this.monthlyReport?.month}/${this.monthlyReport?.year}`],
      [`Total Salary : ${this.monthlyReport?.total_monthly_salary || ''}`],
      [],
      [
        'Date',
        'Employee',
        'Manager',
        'Project',
        'Work Process',
        'Description',
        'Volume',
        'Daily Salary (EUR)',
        'Exchange Rate',
        'Daily Salary (ALL)'
      ]
    ];

    this.dailyReports.forEach(report => {
      wsData.push([
        report.date ? new Date(report.date).toLocaleDateString('en-GB') : '',
        report.employee_name || '',
        report.manager_name || '',
        report.project_name || '',
        report.work_process || '',
        report.description || '',
        report.volume ?? '',
        report.daily_net_salary_eur ?? '',
        report.exchange_rate ?? '',
        report.daily_net_salary ?? ''
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Report');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const filename = `Monthly_Report_${this.monthlyReport?.project?.name || ''}_${this.monthlyReport?.month}-${this.monthlyReport?.year}.xlsx`;
    saveAs(blob, filename);
  }
  exportMonthlyReportPDF(): void {
    if (!this.dailyReports || this.dailyReports.length === 0) return;

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(16);
    doc.text(
      `Monthly Report for ${this.monthlyReport?.project?.name || ''} - ${this.monthlyReport?.month}/${this.monthlyReport?.year}`,
      14,
      15
    );

    // Total Monthly Salary
    doc.setFontSize(12);
    doc.text(`Total Monthly Salary: ${this.monthlyReport?.total_monthly_salary ?? 0}`, 14, 22);

    const body = this.dailyReports.map(report => [
      report.date ? new Date(report.date).toLocaleDateString('en-GB') : '',
      report.manager_name || '',
      report.project_name || '',
      report.work_process || '',
      report.description || '',
      report.volume ?? '',
      report.daily_net_salary_eur ?? '',
      report.exchange_rate ?? '',
      report.daily_net_salary ?? ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'Date',
        'Manager',
        'Project',
        'Work Process',
        'Description',
        'Volume',
        'Daily Salary (EUR)',
        'Exchange Rate',
        'Daily Salary (ALL)'
      ]],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    const filename = `Monthly_Report_${this.monthlyReport?.project?.name || ''}_${this.monthlyReport?.month}-${this.monthlyReport?.year}.pdf`;
    doc.save(filename);
  }
  loadProjectNavigation() {
    this.projectService.getProjectNavigation(this.currentProjectId)
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            console.log("res", res)
            this.nextProjectId = res.nextProjectId;
            this.previousProjectId = res.previousProjectId;
          }
        },
        error: () => {
          this.nextProjectId = null;
          this.previousProjectId = null;
        }
      });
  }

  goNextProject() {
    this.projectService.getProjectNavigation(this.monthlyProjectReportId)
      .subscribe(res => {
        if (res.success && res.nextReportId) {
          this.router.navigate(['/dashboard/monthlyProjectReport', res.nextReportId]);
        } else {
          alert('No next monthly report.');
        }
      });
  }

  goPreviousProject() {
    this.projectService.getProjectNavigation(this.monthlyProjectReportId)
      .subscribe(res => {
        if (res.success && res.previousReportId) {
          this.router.navigate(['/dashboard/monthlyProjectReport', res.previousReportId]);
        } else {
          alert('No previous monthly report.');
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
