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
  selector: 'app-monthly-timesheet-reports',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './monthly-timesheet.component.html',
})

export class MonthlyTimesheetComponent implements OnInit {
  availableMonths: any[] = []; // Muajt që kemi raporte (p.sh "Nëntor 2025")
  selectedMonth: string | null = null;
  monthlyReports: any[] = []; // Raportet ditore për muajin e zgjedhur
  daysInMonth: number[] = []; // Numrat e ditëve për headerin
  role: string = '';
  currentUserRole: string = '';
  currentUserId: any;
  constructor(private reportService: ReportService, private router: Router, private location: Location) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    console.log(" this.currentUserId", this.currentUserId)
    if (this.role === 'employee' || this.role === 'admemployee') {
      // Nëse është employee, shko te employee-reports
      this.loadAvailableMonthsByUser();
    } else {
      this.loadAvailableMonths();
    }

  }

  loadAvailableMonths() {
    this.reportService.getMonthlyReportMonths().subscribe(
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


  loadAvailableMonthsByUser() {
    this.reportService.getMonthlyReportMonthsByUser(this.currentUserId)
      .subscribe({
        next: (res) => {
          this.availableMonths = res.months;
          console.log("Muajt e userit:", res.months);
        },
        error: (err) => {
          console.error(err);
        }
      });
  }

  // Krijon headerin me ditët e muajit
  calculateDaysInMonth(month: string) {
    const [monthName, year] = month.split(' ');
    const monthIndex = this.getMonthIndex(monthName); // 0-11
    const days = new Date(parseInt(year), monthIndex + 1, 0).getDate();
    this.daysInMonth = Array.from({ length: days }, (_, i) => i + 1);
  }

  // viewMonthlyReportsDetail(month: string) {
  //   // Konverto emrin e muajit + vit në numër muaji/vit
  //    console.log('Sending to month:', month);
  //   const [monthName, year] = month.split(' ');
  //   const monthIndex = this.getMonthIndex(monthName) + 1; // 0-based → 1-based
  //   const monthParam = `${monthIndex}/${year}`; // p.sh. "11/2025"

  //   console.log('Sending to backend:', monthParam);

  //   // this.router.navigate(['/dashboard/monthly-timesheet-detail'], { queryParams: { month: monthParam } });
  //   if (this.role === 'employee') {
  //     // Nëse është employee, shko te employee-reports
  //     this.router.navigate(['/dashboard/employee-reports'], { queryParams: { month: monthParam } });
  //   } else {
  //     // Për të gjithë të tjerët shko te monthly-timesheet-detail
  //     this.router.navigate(['/dashboard/monthly-timesheet-detail'], { queryParams: { month: monthParam } });
  //   }
  // }
  viewMonthlyReportsDetail(month: string) {
    // Hiq hapësirat boshe nga fillimi/fundi
    month = month.trim();
    console.log('Sending to month:', month);

    const [monthName, year] = month.split(' ');
    const monthIndex = this.getMonthIndex(monthName) + 1; // 0-based → 1-based
    const monthParam = `${monthIndex}/${year}`; // p.sh. "12/2025"

    console.log('Sending to backend:', monthParam);

    if (this.role === 'employee' || this.role === 'admemployee') {
      this.router.navigate(['/dashboard/employee-reports'], { queryParams: { month: monthParam } });
    } else {
      this.router.navigate(['/dashboard/monthly-timesheet-detail'], { queryParams: { month: monthParam } });
    }
  }


  getMonthIndex(monthName: string): number {
    const months = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
    ];
    return months.indexOf(monthName);
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
