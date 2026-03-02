import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Location } from '@angular/common';

@Component({
  selector: 'app-monthly-timesheet-dettail-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './monthly-timesheet-dettail.component.html',
})

export class MonthlyTimesheetDettailComponent implements OnInit {
  selectedMonth: any | null;
  daysInMonth: number[] = [];
  monthlyReports: any[] = [];
  role: string = '';
  currentUserRole: string = '';
  currentUserId: any;
  companyId: any;
  currentMonth = 0;
  currentYear = 0;
  constructor(private route: ActivatedRoute, private reportService: ReportService,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    this.companyId = user?.company_id || null;
    this.route.queryParams.subscribe(params => {
      this.selectedMonth = params['month'];
      if (this.selectedMonth) {
        const [month, year] = this.selectedMonth.split('/').map(Number);
        this.currentMonth = month;
        this.currentYear = year;


        if (this.role === 'generalmanager') {
          this.loadMonthlyReportsByCompany(this.companyId, this.selectedMonth);
        }
        else {
          this.loadMonthlyReports(this.selectedMonth);
        }
      }
    });
  }

  loadMonthlyReports(month: string) {
    const formattedMonth = this.formatMonthForBackend(month);
    console.log("month", month) // duhet të shfaqë diçka si "12/2025"

    if (!formattedMonth) return; // mos bëj thirrje nëse formatimi dështoi

    this.reportService.getMonthlyTimesheetReport(formattedMonth).subscribe(res => {
      if (res.success) {
        this.monthlyReports = res.reports;
        this.daysInMonth = Array.from({ length: res.daysInMonth }, (_, i) => i + 1);
        console.log("this.monthlyReports", this.monthlyReports)
      } else {
        console.error('Error loading reports', res.message);
      }
    }, err => {
      console.error('HTTP error', err);
    });
  }
  loadMonthlyReportsByCompany(companyId: number, month: string) {
    const formattedMonth = this.formatMonthForBackend(month);

    this.reportService
      .getMonthlyTimesheetReportByCompany(companyId, formattedMonth)
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.monthlyReports = res.reports;
            this.daysInMonth = Array.from({ length: res.daysInMonth }, (_, i) => i + 1);
          } else {
            this.monthlyReports = [];
            this.daysInMonth = [];
          }
        },
        error: (err) => {
          console.error(err);
          this.monthlyReports = [];
          this.daysInMonth = [];
        }
      });
  }


  formatMonthForBackend(monthLabel: string): string {
    if (!monthLabel) return '';

    // nëse është tashmë në format MM/YYYY, e kthen direkt
    if (/^\d{1,2}\/\d{4}$/.test(monthLabel)) {
      return monthLabel;
    }

    // përndryshe, merret emri i muajit në shqip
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


  // getTotal(dailyNetArray: number[]): number {
  //   // Llogarit shumën vetëm për vlerat numerike, i anashkalon null
  //   return dailyNetArray.reduce((sum, val) => sum + (val || 0), 0);
  // }
  getTotal(dailyNetArray: any[]) {
    return dailyNetArray.reduce((sum, d) => {
      return sum + (d?.net || 0);
    }, 0);
  }
  // krijon array me ditët e muajit
  calculateDaysInMonth(daysOrMonth: number | string) {
    if (typeof daysOrMonth === 'number') {
      this.daysInMonth = Array.from({ length: daysOrMonth }, (_, i) => i + 1);
    } else {
      const [monthName, year] = daysOrMonth.split(' ');
      const monthIndex = this.getMonthIndex(monthName);
      const days = new Date(parseInt(year), monthIndex + 1, 0).getDate();
      this.daysInMonth = Array.from({ length: days }, (_, i) => i + 1);
    }
  }

  getMonthIndex(monthName: string): number {
    const months = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
    ];
    return months.indexOf(monthName);
  }
  // exportToExcel() {
  //   const headerRow = ['Employee', ...this.daysInMonth.map(d => d.toString()), 'Total'];

  //   const data = this.monthlyReports.map(emp => {
  //     return [
  //       emp.employee?.name,
  //       ...emp.dailyNetArray.map((n: any) => (n === null ? '-' : n)),
  //       this.getTotal(emp.dailyNetArray)
  //     ];
  //   });

  //   const wsData = [headerRow, ...data];

  //   const worksheet = XLSX.utils.aoa_to_sheet(wsData);
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'Timesheet');

  //   const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  //   const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

  //   saveAs(blob, `Timesheet_${this.selectedMonth}.xlsx`);
  // }

  // exportToExcel() {

  //   const headerRow = [
  //     'Employee',
  //     'ID',
  //     ...this.daysInMonth.flatMap(d => [`${d} Net`, `${d} Project`]),
  //     'Total'
  //   ];

  //   const data = this.monthlyReports.map(emp => {
  //     const dailyData = emp.dailyNetArray.flatMap((d: any) => [
  //       d?.net ?? '-',
  //       d?.project ?? '-'
  //     ]);

  //     return [
  //       emp.employee?.name,
  //       emp.employee?.id ?? '-', 
  //       ...dailyData,
  //       this.getTotal(emp.dailyNetArray)
  //     ];
  //   });

  //   const wsData = [headerRow, ...data];

  //   const worksheet = XLSX.utils.aoa_to_sheet(wsData);
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'Timesheet');

  //   const excelBuffer = XLSX.write(workbook, {
  //     bookType: 'xlsx',
  //     type: 'array'
  //   });

  //   const blob = new Blob([excelBuffer], {
  //     type: 'application/octet-stream'
  //   });

  //   saveAs(blob, `Timesheet_${this.selectedMonth}.xlsx`);
  // }

  exportToExcel() {

    /** HEADER */
    const headerRow = [
      'Employee',
      'ID',
      ...this.daysInMonth.flatMap(d => [
        `${d} Net`,
        `${d} Net Eur without diet`,
        `${d} Project`,
        `${d} Company`
      ]),
      'Total'
    ];

    /** DATA */
    const data = this.monthlyReports.map(emp => {

      const dailyData = emp.dailyNetArray.flatMap((d: any) => [
        d?.net ?? '',
        d?.netEur ?? '',
        d?.project ?? '',
        d?.company ?? ''
      ]);

      return [
        emp.employee?.name ?? '',
        emp.employee?.id ?? '',
        ...dailyData,
        this.getTotal(emp.dailyNetArray) ?? ''
      ];
    });

    /** EXCEL */
    const wsData = [headerRow, ...data];
    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Timesheet');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream'
    });

    saveAs(blob, `Timesheet_${this.selectedMonth}.xlsx`);
  }


  exportToPDF() {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text(`Monthly Timesheet: ${this.selectedMonth}`, 14, 15);

    const headers = ['Employee', ...this.daysInMonth.map(d => d.toString()), 'Total'];

    const body = this.monthlyReports.map(emp => [
      emp.employee?.name,
      ...emp.dailyNetArray.map((n: any) => (n === null ? '-' : n)),
      this.getTotal(emp.dailyNetArray)
    ]);

    autoTable(doc, {
      startY: 25,
      head: [headers],
      body: body,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [100, 149, 237] }
    });

    doc.save(`Timesheet_${this.selectedMonth}.pdf`);
  }
  isTerminationDay(terminatedAt: string | null, day: number, currentMonth: number, currentYear: number): boolean {
    if (!terminatedAt) return false;

    const termDate = new Date(terminatedAt);

    return (
      termDate.getFullYear() === currentYear &&
      termDate.getMonth() + 1 === currentMonth &&
      termDate.getDate() === day
    );
  }

  isAfterTerminationDay(terminatedAt: string | null, day: number, currentMonth: number, currentYear: number): boolean {
    if (!terminatedAt) return false;

    const termDate = new Date(terminatedAt);

    // Nëse muaji ose viti nuk përputhen → është para terminimit
    if (
      termDate.getFullYear() !== currentYear ||
      termDate.getMonth() + 1 !== currentMonth
    ) {
      return false;
    }

    return day > termDate.getDate();
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
