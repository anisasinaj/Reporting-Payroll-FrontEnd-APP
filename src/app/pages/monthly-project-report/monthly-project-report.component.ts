import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Location } from '@angular/common';

@Component({
  selector: 'app-monthly-project-report-month',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './monthly-project-report.component.html',
})

export class MonthlyPrjectReportMonthsComponent implements OnInit {
  availableMonths: any[] = []; // Muajt që kemi raporte (p.sh "Nëntor 2025")
  selectedMonth: any;
  monthlyReports: any[] = []; // Raportet ditore për muajin e zgjedhur
  daysInMonth: number[] = []; // Numrat e ditëve për headerin
  role: string = '';
  currentUserRole: string = '';
  currentUserId: any;
  showGenerateModal = false;
  generating = false;

  selectedYear!: number;

  // Month dropdown
  months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  constructor(private reportService: ReportService, private router: Router,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    console.log(" this.currentUserId", this.currentUserId)
    this.loadAvailableMonths();
  }

  loadAvailableMonths() {
    this.reportService.getMonthlyProjectReportsMonths().subscribe(
      (res: any) => {
        if (res.success) {
          this.availableMonths = res.months;

        } else {
          console.warn('No monthly reports found');
        }
      },
      err => console.error(err)
    );
  }


  // loadAvailableMonthsByUser() {
  //   this.reportService.getMonthlyReportMonthsByUser(this.currentUserId)
  //     .subscribe({
  //       next: (res) => {
  //         this.availableMonths = res.months;
  //         console.log("Muajt e userit:", res.months);
  //       },
  //       error: (err) => {
  //         console.error(err);
  //       }
  //     });
  // }

  // Krijon headerin me ditët e muajit
  calculateDaysInMonth(month: string) {
    const [monthName, year] = month.split(' ');
    const monthIndex = this.getMonthIndex(monthName); // 0-11
    const days = new Date(parseInt(year), monthIndex + 1, 0).getDate();
    this.daysInMonth = Array.from({ length: days }, (_, i) => i + 1);
  }


  viewMonthlyReportsDetail(month: string) {
    // Hiq hapësirat boshe nga fillimi/fundi
    month = month.trim();
    console.log('Sending to month:', month);

    const [monthName, year] = month.split(' ');
    const monthIndex = this.getMonthIndex(monthName) + 1; // 0-based → 1-based
    const monthParam = `${monthIndex}/${year}`; // p.sh. "12/2025"

    console.log('Sending to backend:', monthParam);

    this.router.navigate(['/dashboard/monthlyProjectReport'], { queryParams: { month: monthParam } });

  }


  getMonthIndex(monthName: string): number {
    const months = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
    ];
    return months.indexOf(monthName);
  }
  isCurrentMonth(monthLabel: string): boolean {
    if (!monthLabel) return false;

    const now = new Date();
    const currentMonthIndex = now.getMonth(); // 0–11
    const currentYear = now.getFullYear();

    const [monthName, yearStr] = monthLabel.trim().split(' ');
    const monthIndex = this.getMonthIndex(monthName);
    const year = Number(yearStr);

    return monthIndex === currentMonthIndex && year === currentYear;
  }
  openGenerateMonthlyReportModal(): void {
    const today = new Date();

    this.selectedMonth = today.getMonth() + 1;
    this.selectedYear = today.getFullYear();

    this.showGenerateModal = true;
  }
  generateMonthlyReportForAllProjects(): void {
    if (!this.selectedMonth || !this.selectedYear) {
      alert('Please select month and year.');
      return;
    }

    console.log(this.selectedMonth, this.selectedYear)
    this.generating = true;

    this.reportService.generateMonthlyReportForAllProjects(
      this.selectedMonth,
      this.selectedYear
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.closeGenerateMonthlyReportModal();
        } else {
          alert(res.message || 'Failed to generate monthly reports.');
          this.generating = false;
        }
      },
      error: (err) => {
        console.error('Error generating monthly reports:', err);
        alert(this.extractBackendErrors(err));
        this.generating = false;
      }
    });
  }

  closeGenerateMonthlyReportModal(): void {
    this.showGenerateModal = false;
    this.generating = false;
  }
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Mesazhi i thjeshtë
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Objekti me errors (key → message)
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) {
        msg += err.error.errors[key] + '\n';
      }
    }

    // 3️⃣ Array me errors
    if (Array.isArray(err.error?.errors)) {
      err.error.errors.forEach((e: any) => msg += e + '\n');
    }

    // 4️⃣ Nëse është string
    if (typeof err.error === 'string') {
      msg += err.error + '\n';
    }

    // 5️⃣ Fallback
    if (!msg.trim()) {
      msg = 'An error occurred while saving the user.';
    }

    return msg.trim();
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
