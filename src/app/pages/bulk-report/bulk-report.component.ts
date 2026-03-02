import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReportService } from '../../services/reportService/report.service';
import { DailyReportService } from '../../services/daily-report/daily-report.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { UserService } from '../../services/userService/users.service';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { CurrencyService } from '../../services/currencyService/currency.service';

@Component({
  selector: 'app-bulk-report',
  imports: [CommonModule, RouterModule, FormsModule],
  providers: [Location],
  templateUrl: './bulk-report.component.html',
})
export class BulkReportComponent implements OnInit {

  currentUserId: any;
  projectId: any;
  reportDateISO: string | null = null;
  managerUsers: any[] = [];
  isUploading: boolean = false;
  uploadProgressText: string = "";
  showBulkReportModal: boolean = true; // sepse është faqe e re
  currentMonth: any;
  currentYear: any;
  role: any;
  todayISO!: string;
  reportDeadline: any;
  countdown: string = '';
  constructor(
    private route: ActivatedRoute,
    private projectsService: ProjectService,
    private userService: UserService,
    private reportService: ReportService,
    private dailyReportService: DailyReportService,
    private projectReprtService: ProjectReportService,
    private currencyService: CurrencyService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentUserId = user.user_id;
    this.role = (user.role || '').toLowerCase();
    this.currentMonth = new Date().getMonth() + 1; // 1–12
    this.currentYear = new Date().getFullYear();
    this.loadBulkReportPage();
    this.setReportDeadline();
  }

  loadBulkReportPage() {
    // Llogarit daten FIX
    const now = new Date();
    const reportDate = new Date();

    if (now.getHours() < 12) {
      reportDate.setDate(now.getDate() - 1);
    }

    this.reportDateISO = reportDate.toISOString().split("T")[0];
    console.log("this.reportDateISO", this.reportDateISO)
    console.log("this.currentUserId", this.currentUserId)
    // 🟢 Merr userat pa raport (si te popup)
    this.reportService.getUsersWithoutTodayReportForManagers(
      this.currentUserId,
      this.reportDateISO
    ).subscribe({
      next: (res: any) => {
        this.managerUsers = res.users.map((u: any) => ({
          ...u,
          report: {
            description: '',
            work_process: '',
            volume: null,
            daily_net_salary: null,
            daily_net_salary_eur: null,
            salary_currency: u.currency || 'ALL',
            exchange_rate: null
          }
        }));
      },

      error: () => alert("Error loading reports.")

    });
    console.log("this.managerUsers", this.managerUsers)
  }

  anyUserHasEUR(): boolean {
    return this.managerUsers?.some(u => u.report.salary_currency === 'EUR');
  }

  // Kur ndryshon currency per nje user
  onUserCurrencyChange(user: any) {
    if (!this.reportDateISO) return;
    console.log("this.reportDateISO", this.reportDateISO)
    // Konverto string YYYY-MM-DD ne Date object
    if (user.report.salary_currency === 'EUR') {
      // Merr exchange rate per userin
      const dateObj = new Date(this.reportDateISO);
      console.log("this.dateObj", dateObj)
      this.currencyService.getCurrencyByDate(dateObj).subscribe((res: any) => {
        console.log("this.res", res)
        const rate = res?.data?.exchange_rate ?? null;
        user.report.exchange_rate = rate;
        console.log("user.rate", rate)
        user.report.daily_net_salary = +(user.report.daily_net_salary_eur * rate || 0).toFixed(2);
      });
    } else {
      // ALL selected
      user.report.daily_net_salary_eur = null;
      user.report.exchange_rate = null;
    }
  }

  // Kalkulimi live i salary ne ALL
  calculateSalaryInALL(user: any) {
    if (user.report.daily_net_salary_eur != null && user.report.exchange_rate != null) {
      user.report.daily_net_salary = +(user.report.daily_net_salary_eur * user.report.exchange_rate).toFixed(2);
    } else {
      user.report.daily_net_salary = null;
    }
  }
  onStatusChange(user: any) {
    switch (user.report.status) {

      case 'Leje':
        user.report.working_hours = 8;
        user.report.work_process = 'Leje vjetore';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Leje Sociale':
        user.report.working_hours = 8;
        user.report.work_process = 'Leje Sociale';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;
      case 'Feste Zyrtare':
        user.report.working_hours = 8;
        user.report.work_process = 'Feste Zyrtare';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Raport':
        user.report.working_hours = 8;
        user.report.work_process = 'Raport Mjekesor';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Raport Mjeksor Pa Pagese':
        user.report.working_hours = 0;
        user.report.work_process = 'Raport Mjeksor Pa Pagese';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Mungese me arsye':
        user.report.working_hours = 0;
        user.report.work_process = 'Mungese me arsye';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Mungese pa arsye':
        user.report.working_hours = 0;
        user.report.work_process = 'Mungese pa arsye';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;
      case 'Dite Pushimi':
        user.report.working_hours = 0;
        user.report.work_process = 'Dite Pushimi';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      case 'Dite Pushimi Me Transferte':
        user.report.working_hours = 0;
        user.report.work_process = 'Dite Pushimi Me Transferte';
        user.report.volume = 0;
        this.onWorkingHoursChange(user);
        break;

      default: // Prezent
        user.report.working_hours = null;
        user.report.work_process = '';
        user.report.volume = null;
    }
  }
  onWorkingHoursChange(user: any) {
    if (!this.reportDateISO) return;

    const payload = {
      employee_id: user.user_id,
      working_hours: user.report.working_hours,
      report_date: this.reportDateISO,
      status: user.report.status,
    };

    this.reportService.calculateDailyNetOther(payload)
      .subscribe((res: any) => {

        // 🟥 Error i fshehur brenda data
        if (res?.data?.success === false) {
          const msg = this.getBackendMessage(res);
          alert(msg);
          this.resetReport(user);
          return;
        }

        // 🟢 Sukses normal
        if (res.success && res.data) {
          user.report.daily_net_salary = res.data.daily_net_salary;
          user.report.daily_net_salary_eur = res.data.daily_net_salary_eur;
          user.report.exchange_rate = res.data.exchange_rate;
          user.report.salary_currency = res.data.salary_currency;
          user.report.diet = res.data.diet;
          user.report.daily_net_salary_all = res.data.daily_net_salary_all;
          return;
        }

        // 🟥 Fallback
        const msg = this.getBackendMessage(res);
        if (msg) alert(msg);
        this.resetReport(user);

      }, (error) => {
        const msg = this.getBackendMessage(null, error);
        alert(msg || 'Unexpected error');
        this.resetReport(user);
      });

    console.log(user.report.salary_currency);
    console.log("user.report.daily_net_salary_all", user.report);
  }
  getBackendMessage(res: any, error?: any): string | null {
    return (
      res?.message ||
      res?.data?.message ||
      error?.error?.message ||
      null
    );
  }
  resetReport(user: any) {
    user.report.daily_net_salary = null;
    user.report.daily_net_salary_eur = null;
    user.report.exchange_rate = null;
    user.report.salary_currency = null;
    user.report.diet = null;
    user.report.daily_net_salary_all = null;
  }
  onWorkingHoursInput(user: any, event: any) {
    // Thirr validate
    this.validateWorkingHours(user, event);

    // Pas validimit, thirr onWorkingHoursChange
    this.onWorkingHoursChange(user);
  }
  validateWorkingHours(user: any, event: any) {
    let value = event.target.value;

    // Konverto në numër të plotë dhe merr vetëm pjesën para presjes
    let intValue = Math.floor(Number(value));

    // Kufizo vlerën deri në 8
    if (intValue > 8) {
      intValue = 8;
    }

    // Siguron që nuk shkon nën 0
    if (intValue < 0) {
      intValue = 0;
    }

    // Vendos vlerën e përpunuar tek input dhe ngModel
    event.target.value = intValue;
    user.report.working_hours = intValue;

  }
  submitBulkReports() {
    const invalidUsers = this.managerUsers.filter(
      (u: any) =>
        !u.report ||
        !u.report.work_process?.trim() ||
        u.report.volume == null ||
        (u.report.salary_currency === 'ALL' && u.report.daily_net_salary == null) ||
        (u.report.salary_currency === 'EUR' && u.report.daily_net_salary_eur == null)
    );

    if (invalidUsers.length > 0) {
      const names = invalidUsers.map((u: any) => u.name).join(', ');
      alert(`⚠️ The following users have incomplete reports:\n${names}`);
      return;
    }

    const payload = {
      manager_id: this.currentUserId,
      project_id: this.projectId,
      report_date: this.reportDateISO,
      reports: this.managerUsers.map(u => ({
        employee_id: u.user_id,
        description: u.report.description,
        status: u.report.status,
        work_process: u.report.work_process,
        volume: u.report.volume,
        working_hours: u.report.working_hours,
        daily_net_salary: u.report.daily_net_salary,
        daily_net_salary_eur: u.report.daily_net_salary_eur,
        salary_currency: u.report.salary_currency,
        exchange_rate: u.report.exchange_rate
      }))
    };

    this.isUploading = true;
    this.uploadProgressText = "Saving reports... Please wait.";

    this.dailyReportService.bulkAddReports(payload).subscribe(
      (res: any) => {
        this.isUploading = false;
        if (res.success) {
          alert(res.message);
          // this.showBulkReportModal = false;
          this.router.navigate(['/dashboard/home']);
        } else {
          // 🟢 Merr mesazhin direkt nga backend
          alert(res.message || 'Failed to create reports.');
        }
      },
      (err) => {
        this.isUploading = false;
        console.error(err);

        // 🟢 Ky është triku: merr mesazhin real nga backend
        const backendMessage = err?.error?.message || 'Error while creating reports.';
        alert(backendMessage);
      }
    );
  }
  closeBulkReportModal() {
    this.router.navigate(['/dashboard/home']);
  }
  setReportDeadline() {
    const now = new Date();

    // Nese jemi pas ores 12:00 => raporti eshte per sot dhe afati eshte neser 12:00
    // Nese jemi para ores 12:00 => raporti eshte per dje dhe afati eshte sot 12:00
    if (now.getHours() >= 12) {
      // Report for = sot
      this.todayISO = now.toLocaleDateString('en-CA'); // YYYY-MM-DD
      const deadline = new Date(now);
      deadline.setDate(now.getDate() + 1); // neser
      deadline.setHours(12, 0, 0, 0);
      this.reportDeadline = deadline;
    } else {
      // Report for = dje
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      this.todayISO = yesterday.toLocaleDateString('en-CA'); // YYYY-MM-DD

      const deadline = new Date(now);
      // Afati per raportin e djeshem eshte sot ora 12:00
      deadline.setHours(12, 0, 0, 0);
      this.reportDeadline = deadline;
    }
  }
  updateCountdown() {
    const now = new Date();
    let diff = this.reportDeadline.getTime() - now.getTime();

    // Nese diff <= 0, do te thote qe kaluam 12:00 — rishfaqim deadline + todayISO sakte
    if (diff <= 0) {
      // Rifreskojme deadline dhe todayISO (kjo ndryshon "Report for" nese duhet)
      this.setReportDeadline();
      diff = this.reportDeadline.getTime() - now.getTime();
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    this.countdown = `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }
  pad(n: number) {
    return n < 10 ? '0' + n : n;
  }
}
