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
  selector: 'app-project-reports-dettail',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './project-reports-dettail.component.html',
})
export class ProjectReportsDettailComponent {
  reports: any[] = [];
  paginatedReports: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 100;
  totalPages: number = 1;
  role: string = '';
  currentUserId: number = 0;
  loading: boolean = false;
  errorMsg: string = '';
  showEditModal: boolean = false;
  selectedDate: string = '';
  currentEurRate: any;
  selectedCurrency: 'ALL' | 'EUR' = 'ALL';
  editingReport: any = {}; // objekt i raportit që po editohet
  projectId: any;
  reportDateISO: string | null = null;
  currentProjectId!: any;
  hasNextReport = false;
  hasPreviousReport = false;
  nextProjectId: number | null = null;
  previousProjectId: number | null = null;
  // projectId: any;
  categoriesWithProcesses: any[] = [];
  constructor(private reportService: ReportService, private router: Router,
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private currencyService: CurrencyService,
    private processService: ProcessService,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || null;

    this.route.queryParams.subscribe(params => {
      // DATE
      this.selectedDate = params['date']
        ? params['date']
        : this.formatDate(new Date());

      this.currentProjectId = params['projectId'] ? Number(params['projectId']) : null;

      // PROJECT
      this.projectId = params['projectId']
        ? Number(params['projectId'])
        : null;

      if (!this.projectId) {
        console.error('Project ID missing in URL');
        return;
      }

      // LOAD REPORTS
      // this.loadReportsByDate(this.projectId, this.selectedDate);
      this.loadReportsByDate(this.currentProjectId, this.selectedDate);


      // DATE NAVIGATION CHECK
      this.checkPreviousDayHasReports(this.selectedDate);
      this.checkNextDayHasReports(this.selectedDate);
      this.currentProjectId = this.projectId;
      // PROJECT NAVIGATION CHECK
      this.loadProjectNavigation();
    });
  }


  loadReportsByDate(projectId: string | number, date?: string) {
    this.loading = true;
    this.errorMsg = '';
    if (date) this.selectedDate = date;

    this.reportService.getReportDatesByProject(projectId, date).subscribe({
      next: (res: any) => {
        this.reports = res.reports || []; // res.reports → res.reportDates

        if (this.reports.length === 0) {
          this.errorMsg = 'No reports found';
        } else {
          this.errorMsg = '';
        }

        this.updatePagination();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;

        if (err.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error(err);
          this.errorMsg = err.error?.message || 'Failed to load reports';
        }
      }
    });
  }

  // Pagination + search
  updatePagination() {
    let filtered = this.reports;
    if (this.searchText) {
      const text = this.searchText.toLowerCase();
      // filtered = this.reports.filter(r =>
      //   r.employee_name?.toLowerCase().includes(text) ||
      //   r.manager_name?.toLowerCase().includes(text) ||
      //   r.project_name?.toLowerCase().includes(text)
      // );
      filtered = this.reports.filter(r => {
        const row =
          (r.employee?.name || '') +
          (r.manager?.name || '') +
          (r.project?.name || '') +
          (r.volume ?? '') +
          (r.daily_net_salary_eur ?? '') +
          (r.exchange_rate ?? '') +
          (r.daily_net_salary ?? '') +
          (r.description || '') +
          (r.work_process || '') +
          (r.report_date || '') +
          (r.is_closed ? 'Closed for changes' : 'Open to change');

        return row.toLowerCase().includes(text);
      });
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

  // Kontrolli për edit/delete
  canEdit(report: any): boolean {
    if (report.is_closed) return false;
    return this.role === 'manager' && report.manager_id === this.currentUserId;
  }

  editTooltip(report: any) {
    if (report.is_closed) return 'You can no longer edit the report';
    if (this.role !== 'manager' && this.role !== 'hrmanagement') return 'Only the manager can Edit this Report';
    return '';
  }

  deleteTooltip(report: any) {
    if (report.is_closed) return 'You can no longer delete the report';
    if (this.role !== 'manager' && this.role !== 'hrmanagement') return 'Only the manager can delete this Report';
    return '';
  }

  // editReport(reportId: number) {
  //   const report = this.reports.find(r => r.report_id === reportId);
  //   if (!report) return;

  //   this.editingReport = { ...report };
  //   this.editingReport.selectedProcess = null;
  //   this.projectId = report.project_id;

  //   this.loadProjectProcessesAndSelect();
  //   this.showEditModal = true;
  // }
  editReport(reportId: number) {
    const report = this.reports.find(r => r.report_id === reportId);
    if (!report) return;

    // kopjo objektin për edit
    this.editingReport = { ...report };

    // reset proceset dhe kategoritë
    this.editingReport.selectedProcess = null;
    this.editingReport.selectedCategory = null;
    this.editingReport.availableProcesses = [];

    this.projectId = report.project_id;

    // Ngarko kategoritë dhe proceset për projektin
    this.loadProjectProcessesAndSelect();

    this.showEditModal = true;
  }


  // loadProjectProcessesAndSelect(): void {
  //   this.processService.getProcessesByProjectId(this.projectId).subscribe({
  //     next: (res: any) => {
  //       this.categoriesWithProcesses = res.processes || [];

  //       if (this.editingReport.process_id) {
  //         for (const category of this.categoriesWithProcesses) {
  //           const found = category.processes?.find(
  //             (p: any) => p.process_id === this.editingReport.process_id
  //           );
  //           if (found) {
  //             this.editingReport.selectedProcess = found;
  //             break;
  //           }
  //         }
  //       }
  //     },
  //     error: (err) => {
  //       console.error('Error loading project processes:', err);
  //     }
  //   });
  // }
  loadProjectProcessesAndSelect(): void {
    this.processService.getProcessesByProjectId(this.projectId).subscribe({
      next: (res: any) => {
        this.categoriesWithProcesses = res.processes || [];

        // Nëse raporti ka një work_process
        if (this.editingReport.work_process) {
          // gjej kategori dhe proces që përputhet me titullin
          for (const category of this.categoriesWithProcesses) {
            const found = category.processes?.find(
              (p: any) => p.title === this.editingReport.work_process
            );
            if (found) {
              this.editingReport.selectedCategory = category;
              this.editingReport.selectedProcess = found;
              this.editingReport.availableProcesses = category.processes || [];
              break;
            }
          }
        }
      },
      error: (err) => {
        console.error('Error loading project processes:', err);
      }
    });
  }

  saveEditedReport() {
    // ✅ Kontrolli për fushat required (0 lejohet)
    if (this.editingReport.selectedProcess) {
      this.editingReport.process_id = this.editingReport.selectedProcess.process_id;
      this.editingReport.work_process = this.editingReport.selectedProcess.title; // nëse do ta ruash edhe tekstin
    }
    if (
      (this.editingReport.salary_currency === 'EUR' &&
        (this.editingReport.daily_net_salary_eur === null || this.editingReport.daily_net_salary_eur === undefined)) ||
      this.editingReport.volume === null || this.editingReport.volume === undefined ||
      !this.editingReport.work_process
    ) {
      alert('Please fill all required fields!');
      return;
    }
    console.log("this.editingReport", this.editingReport)
    this.reportService.updateReport(this.editingReport.report_id, this.editingReport).subscribe({
      next: (res) => {
        console.log('Report updated successfully', res);
        this.showEditModal = false;
        if (this.selectedDate && this.projectId) {
          this.loadReportsByDate(this.projectId, this.selectedDate);
        } else if (this.projectId) {
          this.loadReportsByDate(this.projectId);
        }
        // this.loadReportsByDate(this.projectId, this.selectedDate);
      },
      error: (err) => {
        console.error('Failed to update report', err);
        alert(this.extractBackendErrors(err));
      }
    });
  }

  /**
   * Merr të gjitha mesazhet nga backend dhe i kthen si string
   */
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Mesazhi i thjeshtë
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Objekti me errors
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
      msg = 'Failed to update report.';
    }

    return msg.trim();
  }

  deleteReport(reportId: number) {
    if (!confirm('Are you sure you want to delete this report?')) return;

    this.reportService.deleteReport(reportId).subscribe({
      next: (res) => {
        console.log('Report deleted/closed:', res);
        // Rifresko listën e raporteve pas fshirjes
        // this.loadReports();
        this.loadReportsByDate(this.selectedDate);
      },
      error: (err) => {
        console.error('Failed to delete report:', err);
        alert('Failed to delete report.');
      }
    });
  }
  exportReportsExcel(): void {
    const wsData: any[] = [
      ['All Reports'],
      [],
      ['Employee', 'Manager', 'Project', 'Volume', 'Daily Salary (EUR)', 'Exchange Rate', 'Daily Salary (ALL)', 'Description', 'Attendance Status', 'Working Hours', 'Work Process', 'Report Date', 'Status']
    ];

    this.reports.forEach(r => {
      wsData.push([
        r.employee?.name || '',
        r.manager?.name || '',
        r.project?.name || '',
        r.volume != null ? Number(r.volume) : 0,
        r.daily_net_salary_eur != null ? Number(r.daily_net_salary_eur) : 0,
        r.exchange_rate ?? '',
        r.daily_net_salary != null ? Number(r.daily_net_salary) : 0,
        r.description || '',
        r.status || '',
        r.working_hours != null ? Number(r.working_hours) : 0,
        r.work_process || '',
        r.report_date || '',
        r.is_closed ? 'Closed for changes' : 'Open to change'
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `Reports_List_${new Date().toLocaleDateString('en-GB')}.xlsx`);
  }

  exportReportsPDF(): void {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    doc.setFontSize(16);
    doc.text('All Reports', 14, 15);

    const body = this.reports.map(r => [
      r.employee?.name || '',
      r.manager?.name || '',
      r.project?.name || '',
      r.volume ?? '',
      r.daily_net_salary_eur ?? '',
      r.exchange_rate ?? '',
      r.daily_net_salary ?? '',
      r.description || '',
      r.status || '',
      r.working_hours || '',
      r.work_process || '',
      r.report_date || '',
      r.is_closed ? 'Closed for changes' : 'Open to change'
    ]);

    autoTable(doc, {
      startY: 25,
      head: [['Employee', 'Manager', 'Project', 'Volume', 'Daily Salary (EUR)', 'Exchange Rate', 'Daily Salary (ALL)', 'Description', 'Attendance Status', 'Working Hours', 'Work Process', 'Report Date', 'Status']],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    doc.save(`Reports_List_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }


  onEditCurrencyChange(newCurrency: string) {
    if (!this.selectedDate) return;

    const dateObj = new Date(this.selectedDate);

    if (newCurrency === 'EUR') {
      // Fetch kursin sipas dates së zgjedhur
      this.currencyService.getCurrencyByDate(dateObj).subscribe(
        (res: any) => {
          const rate = parseFloat(res?.data?.exchange_rate ?? res?.data?.[0]?.exchange_rate);
          this.editingReport.exchange_rate = rate;
          this.calculateSalaryInALL();
        },
        err => {
          console.error('Error fetching exchange rate', err);
          this.editingReport.exchange_rate = null;
        }
      );

    } else {
      // Nëse kthehet tek ALL, null-oj fushat
      this.editingReport.exchange_rate = null;
      this.editingReport.daily_net_salary_eur = null;
    }
  }

  calculateSalaryInALL() {
    if (
      this.editingReport.salary_currency === "EUR" &&
      this.editingReport.daily_net_salary_eur &&
      this.editingReport.exchange_rate
    ) {
      this.editingReport.daily_net_salary =
        this.editingReport.daily_net_salary_eur *
        this.editingReport.exchange_rate;
    }
  }
  // onEditWorkingHoursChange() {

  //   if (!this.reportDateISO) return;

  //   const payload = {
  //     employee_id: this.editingReport.employee_id,
  //     working_hours: this.editingReport.working_hours,
  //     report_date: this.reportDateISO,
  //     status: this.editingReport.status,
  //   };

  //   this.reportService.calculateDailyNet(payload)
  //     .subscribe((res: any) => {
  //       if (res.success && res.data) {
  //         this.editingReport.daily_net_salary = res.data.daily_net_salary;
  //         this.editingReport.daily_net_salary_all = res.data.daily_net_salary_all;
  //         this.editingReport.daily_net_salary_eur = res.data.daily_net_salary_eur;
  //         this.editingReport.exchange_rate = res.data.exchange_rate;
  //         this.editingReport.salary_currency = res.data.salary_currency;
  //       }
  //     });
  // }
  onEditWorkingHoursChange() {

    // if (!this.reportDateISO) return;

    const payload = {
      employee_id: this.editingReport.employee_id,
      working_hours: this.editingReport.working_hours,
      report_date: this.editingReport.report_date,
      status: this.editingReport.status,
      project_id: this.editingReport.project_id
    };
    console.log("onEditWorkingHoursChange", payload)
    this.editingReport.errorMessage = null;

    this.reportService.calculateDailyNet(payload)
      .subscribe(
        (res: any) => {

          // 🟥 KY ISHTE RASTI QE PO MUNGOI
          if (res?.data?.success === false) {
            this.editingReport.errorMessage = res.data.message;
            this.resetEditReportSalaries();
            return;
          }

          // 🟢 Sukses i vërtetë
          if (res?.success && res?.data) {
            this.editingReport.daily_net_salary = res.data.daily_net_salary;
            this.editingReport.daily_net_salary_eur = res.data.daily_net_salary_eur;
            this.editingReport.exchange_rate = res.data.exchange_rate;
            this.editingReport.salary_currency = res.data.salary_currency;
            return;
          }
        },
        (error) => {
          const msg = error?.error?.message || error?.message;
          this.editingReport.errorMessage = msg;
          this.resetEditReportSalaries();
        }
      );
  }

  resetEditReportSalaries() {
    this.editingReport.daily_net_salary = null;
    this.editingReport.daily_net_salary_eur = null;
    this.editingReport.exchange_rate = null;
    this.editingReport.salary_currency = null;
  }
  onEditStatusChange() {
    switch (this.editingReport.status) {

      case 'Leje':
        this.editingReport.working_hours = 8;
        this.editingReport.work_process = 'Leje vjetore';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;
      case 'Leje Sociale':
        this.editingReport.working_hours = 8;
        this.editingReport.work_process = 'Leje Sociale';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;
      case 'Feste Zyrtare':
        this.editingReport.working_hours = 8;
        this.editingReport.work_process = 'Feste Zyrtare';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;
      case 'Raport':
        this.editingReport.working_hours = 8;
        this.editingReport.work_process = 'Raport Mjekesor';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      case 'Raport Mjeksor Pa Pagese':
        this.editingReport.working_hours = 0;
        this.editingReport.work_process = 'Raport Mjeksor Pa Pagese';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      case 'Mungese me arsye':
        this.editingReport.working_hours = 0;
        this.editingReport.work_process = 'Mungese me arsye';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      case 'Mungese pa arsye':
        this.editingReport.working_hours = 0;
        this.editingReport.work_process = 'Mungese pa arsye';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      case 'Dite Pushimi':
        this.editingReport.working_hours = 0;
        this.editingReport.work_process = 'Dite Pushimi';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      case 'Dite Pushimi Me Transferte':
        this.editingReport.working_hours = 0;
        this.editingReport.work_process = 'Dite Pushimi Me Transferte';
        this.editingReport.volume = 0;
        this.onEditWorkingHoursChange();
        break;

      default: // Prezent
        this.editingReport.working_hours = null;
        this.editingReport.work_process = '';
        this.editingReport.volume = null;
    }
  }
  goToPreviousDate() {
    if (!this.selectedDate || !this.hasPreviousReport) return;

    const prevDate = new Date(this.selectedDate);
    prevDate.setDate(prevDate.getDate() - 1);

    const formatted = this.formatDate(prevDate);
    // this.selectedDate = formatted;

    // load reports për të mbajtur projektin aktual
    this.loadReportsByDate(this.projectId, formatted);

    // përditëso URL: vetëm data ndryshon, projekti mbetet
    this.updateQueryParams(this.selectedDate, this.currentProjectId);


    this.checkPreviousDayHasReports(formatted);
    this.checkNextDayHasReports(formatted);
  }

  goToNextDate() {
    if (!this.selectedDate || !this.hasNextReport) return;

    const nextDate = new Date(this.selectedDate);
    nextDate.setDate(nextDate.getDate() + 1);

    const formatted = this.formatDate(nextDate);
    // this.selectedDate = formatted;

    // load reports për të mbajtur projektin aktual
    this.loadReportsByDate(this.projectId, formatted);

    // përditëso URL: vetëm data ndryshon, projekti mbetet
    this.updateQueryParams(this.selectedDate, this.currentProjectId);


    this.checkPreviousDayHasReports(formatted);
    this.checkNextDayHasReports(formatted);
  }


  // private updateQueryParams(date: string, projectId: number) {
  //   this.router.navigate([], {
  //     relativeTo: this.route,
  //     queryParams: { date: date, projectId: projectId },
  //     queryParamsHandling: 'merge' // ruan query params të tjera
  //   });
  // }
  private updateQueryParams(date: string, projectId: number) {
    // siguro që date është string ISO
    const safeDate = typeof date === 'string' ? date : this.formatDate(new Date(date));

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { date: safeDate, projectId: projectId },
      queryParamsHandling: 'merge'
    });
  }
  loadProjectNavigation() {
    console.log("Loading navigation for:", this.currentProjectId, this.selectedDate);

    this.projectService.getProjectIdNavigation(this.currentProjectId, this.selectedDate)
      .subscribe({
        next: (res: any) => {
          if (res.success) {
            this.nextProjectId = res.nextProjectId;
            this.previousProjectId = res.previousProjectId;
            console.log("Navigation IDs:", this.previousProjectId, this.nextProjectId);
          }
        },
        error: () => {
          this.nextProjectId = null;
          this.previousProjectId = null;
        }
      });
  }


  goNextProject() {
    if (!this.nextProjectId) return;

    this.currentProjectId = this.nextProjectId;

    // ✅ saktë: projectId, pastaj date
    this.loadReportsByDate(this.currentProjectId, this.selectedDate);

    this.updateQueryParams(this.selectedDate, this.currentProjectId);

    this.loadProjectNavigation();
  }

  goPreviousProject() {
    if (!this.previousProjectId) return;

    this.currentProjectId = this.previousProjectId;

    // ✅ saktë: projectId, pastaj date
    this.loadReportsByDate(this.currentProjectId, this.selectedDate);

    this.updateQueryParams(this.selectedDate, this.currentProjectId);

    this.loadProjectNavigation();
  }


  // onEditProcessSelect() {
  //   if (this.editingReport.selectedProcess) {
  //     this.editingReport.work_process =
  //       this.editingReport.selectedProcess.title;

  //     this.editingReport.process_id =
  //       this.editingReport.selectedProcess.process_id;
  //   } else {
  //     this.editingReport.work_process = '';
  //     this.editingReport.process_id = null;
  //   }
  // }

  private checkNextDayHasReports(currentDate: string) {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 1);
    const nextDate = this.formatDate(next);

    // vetë role dhe userId për të filtruar raporte
    const userId = ['manager', 'hrmanagement', 'employee'].includes(this.role)
      ? this.currentUserId
      : undefined;

    const roleParam = this.role === 'employee' ? 'employee' : this.role;

    this.reportService.getReportsByDate(nextDate, userId, roleParam)
      .subscribe({
        next: (res: any) => {
          const reports = res.reports || [];
          this.hasNextReport = reports.length > 0;
        },
        error: (err) => {
          if (err.status === 403) {
            // 🚫 Forbidden → ridrejtim
            this.router.navigate(['/dashboard/']);
          } else {
            console.error('Error checking next day reports:', err);
            this.hasNextReport = false;
          }
        }
      });
  }

  private checkPreviousDayHasReports(currentDate: string) {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 1);
    const prevDate = this.formatDate(prev);

    const userId = ['manager', 'hrmanagement', 'employee'].includes(this.role)
      ? this.currentUserId
      : undefined;

    const roleParam = this.role === 'employee' ? 'employee' : this.role;

    this.reportService.getReportsByDate(prevDate, userId, roleParam)
      .subscribe({
        next: (res: any) => {
          const reports = res.reports || [];
          this.hasPreviousReport = reports.length > 0;
        },
        error: (err) => {
          if (err.status === 403) {
            // 🚫 Forbidden → ridrejtim
            this.router.navigate(['/dashboard/']);
          } else {
            console.error('Error checking previous day reports:', err);
            this.hasPreviousReport = false;
          }
        }
      });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
  isAdminOrHr(): boolean {
    return this.role === 'administrator' || this.role === 'hr';
  }
  isPrezentStatus(): boolean {
    return this.editingReport?.status === 'Prezent'
      || this.editingReport?.status === 'Prezent Pa Diet'
      || this.editingReport?.status === 'Prezent Pa Fjetje';
  }

  // Kur ndryshon kategoria
  onEditCategorySelect() {
    const category = this.editingReport.selectedCategory;
    this.editingReport.availableProcesses = category?.processes || [];

    // reset process kur ndryshon kategoria
    this.editingReport.selectedProcess = null;
    this.editingReport.work_process = null;
  }

  // Kur ndryshon process
  onEditProcessSelect() {
    const process = this.editingReport.selectedProcess;
    if (process) {
      // kjo është vlera që shkon në backend
      this.editingReport.work_process = process.title;
    } else {
      this.editingReport.work_process = null;
    }
  }

}
