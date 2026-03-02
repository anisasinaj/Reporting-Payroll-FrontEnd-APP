import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Location } from '@angular/common';
@Component({
  selector: 'app-monthly-report',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './monthly-report.component.html',
})
export class MonthlyReportComponent {
  monthlyReportId!: number;
  monthlyReport: any;
  dailyReports: any[] = [];
  loading = true;

  constructor(private route: ActivatedRoute, private reportService: ReportService,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.monthlyReportId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadMonthlyReport();
  }

  loadMonthlyReport() {
    this.reportService.getMonthlyReport(this.monthlyReportId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.monthlyReport = res.monthlyReport;
          this.dailyReports = res.dailyReports || [];
          console.log("this.dailyReports", this.dailyReports)
          this.fixBackendDates();
          this.fillMissingDates();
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

  getTotalSalary(): number {
    if (!this.dailyReports || this.dailyReports.length === 0) return 0;

    return this.dailyReports
      .reduce((sum, r) => sum + (Number(r.daily_net_salary) || 0), 0);
  }
  getTotalSalaryFormatted(): string {
    const total = this.getTotalSalary();
    return total.toFixed(0);
  }

  exportMonthlyReportExcel(): void {
    if (!this.dailyReports || this.dailyReports.length === 0) return;

    const wsData: any[] = [
      // Titulli i raportit
      [`Monthly Report for ${this.monthlyReport?.employee?.name || ''} - ${this.monthlyReport?.month}/${this.monthlyReport?.year}`],
      [],

      // 🟢 Info mbi employee dhe month poshtë titullit
      [`Employee Name:`, this.monthlyReport?.employee?.name || ''],
      [`Month:`, `${this.monthlyReport?.month} / ${this.monthlyReport?.year}`],
      [`Total Salary (ALL):`, this.monthlyReport?.total_daily_salary ?? ''],
      [`Benefits:`, this.monthlyReport?.benefits_amount ?? ''],
      [`Total Salary include benefits:`, this.monthlyReport?.total_salary_with_benefits ?? ''],
      [],

      // Header tabela
      [
        'Date',
        'Daily Salary (EUR)',
        'Exchange Rate',
        'Daily Salary (ALL)',
        'Project',
        'Manager',
        'Description',
        'Work Process',
        'Volume'
      ]
    ];

    // Data për çdo ditë
    this.dailyReports.forEach(report => {
      wsData.push([
        report.date ? new Date(report.date).toLocaleDateString('en-GB') : '',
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

    // Totals rresht në fund
    wsData.push([]);
    wsData.push([
      'TOTALS',
      '', // Daily Salary (EUR)
      '', // Exchange Rate
      this.monthlyReport.total_daily_salary ?? '',
      '', '', '', '', this.monthlyReport.benefits_amount ?? ''
    ]);
    wsData.push([
      '',
      '',
      '',
      this.monthlyReport.total_salary_with_benefits ?? '',
    ]);

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Report');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const filename = `Monthly_Report_${this.monthlyReport?.employee?.name || ''}_${this.monthlyReport?.month}-${this.monthlyReport?.year}.xlsx`;
    saveAs(blob, filename);
  }


  exportMonthlyReportPDF(): void {
    if (!this.dailyReports || this.dailyReports.length === 0) return;

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(16);

    // Titulli i raportit
    doc.text(
      `Monthly Report for ${this.monthlyReport?.employee?.name || ''} - ${this.monthlyReport?.month}/${this.monthlyReport?.year}`,
      14,
      15
    );

    // Info mbi employee dhe month poshtë titullit
    doc.setFontSize(12);
    let currentY = 25; // fillimi poshtë titullit
    doc.text(`Employee Name: ${this.monthlyReport?.employee?.name || ''}`, 14, currentY);
    currentY += 7;
    doc.text(`Month: ${this.monthlyReport?.month} / ${this.monthlyReport?.year}`, 14, currentY);
    currentY += 7;
    doc.text(`Total Salary (ALL): ${this.monthlyReport?.total_daily_salary ?? ''}`, 14, currentY);
    currentY += 7;
    doc.text(`Benefits: ${this.monthlyReport?.benefits_amount ?? ''}`, 14, currentY);
    currentY += 7;
    doc.text(`Total Salary include benefits: ${this.monthlyReport?.total_salary_with_benefits ?? ''}`, 14, currentY);
    currentY += 10; // hapsirë para tabelës

    // Body tabela
    const body = this.dailyReports.map(report => [
      report.date ? new Date(report.date).toLocaleDateString('en-GB') : '',
      report.daily_net_salary_eur ?? '',
      report.exchange_rate ?? '',
      report.daily_net_salary ?? '',
      report.project_name || '',
      report.manager_name || '',
      report.description || '',
      report.work_process || '',
      report.volume ?? ''
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [[
        'Date',
        'Daily Salary (EUR)',
        'Exchange Rate',
        'Daily Salary (ALL)',
        'Project',
        'Manager',
        'Description',
        'Work Process',
        'Volume'
      ]],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    const filename = `Monthly_Report_${this.monthlyReport?.employee?.name || ''}_${this.monthlyReport?.month}-${this.monthlyReport?.year}.pdf`;
    doc.save(filename);
  }

  fixBackendDates() {
    const year = Number(this.monthlyReport.year);
    const month = Number(this.monthlyReport.month);

    this.dailyReports = this.dailyReports.filter(r => {
      const d = new Date(r.date);
      return d.getFullYear() === year && (d.getMonth() + 1) === month;
    });
  }
  // fillMissingDates() {
  //   if (!this.monthlyReport) return;

  //   const year = Number(this.monthlyReport.year);
  //   const month = Number(this.monthlyReport.month); // 1-12

  //   // Numri i ditëve të muajit
  //   const daysInMonth = new Date(year, month, 0).getDate();

  //   const filledReports = [];

  //   for (let day = 1; day <= daysInMonth; day++) {

  //     // ❗ DATE FIX — nuk përdorim new Date() fare
  //     const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  //     const existing = this.dailyReports.find(r => r.date.startsWith(dateStr));

  //     filledReports.push(
  //       existing || {
  //         date: dateStr,
  //         daily_net_salary_eur: null,
  //         exchange_rate: null,
  //         daily_net_salary: null,
  //         project_name: '-',
  //         manager_name: '-',
  //         description: '-',
  //         work_process: '-',
  //         volume: '-'
  //       }
  //     );
  //   }

  //   this.dailyReports = filledReports;
  // }
  fillMissingDates() {
    if (!this.monthlyReport) return;

    const year = Number(this.monthlyReport.year);
    const month = Number(this.monthlyReport.month); // 1-12

    // Numri i ditëve të muajit
    const daysInMonth = new Date(year, month, 0).getDate();

    const filledReports = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // Gjej të gjithë raportet për këtë ditë
      const reportsForDay = this.dailyReports.filter(r => r.date.startsWith(dateStr));

      if (reportsForDay.length > 0) {
        // shto të gjithë raportet
        reportsForDay.forEach(r => filledReports.push(r));
      } else {
        // nëse nuk ka raport, shto rresht bosh
        filledReports.push({
          date: dateStr,
          daily_net_salary_eur: null,
          exchange_rate: null,
          daily_net_salary: null,
          project_name: '-',
          manager_name: '-',
          description: '-',
          work_process: '-',
          volume: '-'
        });
      }
    }

    this.dailyReports = filledReports;
  }


  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }


}
