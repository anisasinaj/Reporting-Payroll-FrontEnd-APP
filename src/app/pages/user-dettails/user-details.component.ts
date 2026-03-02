import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../services/projectService/projects.service';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/userService/users.service';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../services/reportService/report.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import 'jspdf-autotable';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CurrencyService } from '../../services/currencyService/currency.service';
import { Location } from '@angular/common';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { ProcessService } from '../../services/processService/process.service';
@Component({
  selector: 'app-user-details',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './user-details.component.html',
})
export class UserDetailsComponent implements OnInit {
  availableMonths: any[] = [];
  userId!: number;
  user: any = {};
  reports: any[] = [];
  role: string = '';
  dailyReports: any[] = [];
  monthlyReports: any[] = [];
  activeTab: string = 'daily'; // default tab
  // Për modal edit
  showEditModal: boolean = false;
  reportDateISO: string | null = null;
  editingReport: any = {}; // objekt i raportit që po editohet
  // Pagination & filter për daily reports
  searchDailyTerm: string = '';
  currentDailyPage: number = 1;
  dailyReportsPerPage: number = 100;
  totalDailyPages: number = 1;
  paginatedDailyReports: any[] = [];
  // Pagination & filter për monthly reports
  searchMonthlyTerm: string = '';
  currentMonthlyPage: number = 1;
  monthlyReportsPerPage: number = 100;
  totalMonthlyPages: number = 1;
  paginatedMonthlyReports: any[] = [];
  selectedDate: any;
  showGenerateModal: boolean = false;
  selectedUserId!: number;
  selectedMonth!: number;
  selectedYear!: number;
  paginatedReportDates: any[] = [];
  currentPage: number = 1;
  pageSize: number = 100;
  reportDates: any[] = [];
  totalPages: number = 1;
  projectId: any;
  categoriesWithProcesses: any[] = [];
  // Tab state
  activeProcessTab: string = 'controller';
  controlledProcesses: any[] = [];
  responsibleProcesses: any[] = [];

  paginatedProcesses: any[] = [];
  currentProcessPage: number = 1;
  totalProcessPages: number = 1;
  searchProcessTerm: string = '';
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
    { value: 12, name: 'December' },
  ];
  constructor(
    private route: ActivatedRoute,
    private userService: UserService,
    private router: Router,
    private reportService: ReportService,
    private currencyService: CurrencyService,
    private processService: ProcessService,
    private location: Location
  ) { }

  ngOnInit(): void {
    // Merr ID e user-it nga route params
    this.userId = Number(this.route.snapshot.paramMap.get('id'));

    // Merr rolin nga localStorage (ose nga auth service nëse ke)
    this.role = localStorage.getItem('role') || '';

    // Ngarko të dhënat e userit dhe raportet
    this.loadUserDetails();
    this.loadUserReports();
    // this.loadReportDates();
    this.loadAvailableMonthsByUser();
    this.loadProcesses();
  }

  loadUserDetails(): void {
    this.userService.getUserById(this.userId).subscribe({
      next: (res: any) => {
        console.log('res', res);
        this.user = res.user || res;
      },
      error: (err) => {
        if (err.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error('Error loading employee details:', err);
        }
      }
    });
  }

  // 🔹 Merr raportet e userit
  loadUserReports(): void {
    this.reportService.getReportsByEmployee(this.userId).subscribe({
      next: (res: any) => {
        this.dailyReports = res.reports || [];
        console.log("this.reports", this.dailyReports);
        this.updateDailyPagination();
        // this.updateMonthlyPagination();
      },
      error: (err) => {
        console.error('Error loading employee reports:', err);
      }
    });
    this.reportService.getMonthlyReportsByUser(this.userId).subscribe({
      next: (res: any) => {
        this.monthlyReports = res.reports || [];
        console.log("this.monthlyReports", this.monthlyReports);
        // this.updateDailyPagination();
        this.updateMonthlyPagination();
      },
      error: (err) => {
        console.error('Error loading employee reports:', err);
      }
    });
  }
  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedReportDates = this.reportDates.slice(start, end);
  }
  loadReportDates() {
    this.reportService.getUserDates(this.userId,).subscribe(
      (res: any) => {
        if (res.success) {
          this.reportDates = res.reportDates;
          this.totalPages = Math.ceil(this.reportDates.length / this.pageSize);
          this.updatePagination();
        }
      },
      err => console.error(err)
    );
  }

  // user-details.component.ts
  deleteReport(reportId: number) {
    if (!confirm('Are you sure you want to delete this report?')) return;

    this.reportService.deleteReport(reportId).subscribe({
      next: (res) => {
        console.log('Report deleted/closed:', res);
        // Rifresko listën e raporteve pas fshirjes
        this.loadUserReports();
      },
      error: (err) => {
        console.error('Failed to delete report:', err);
        alert('Failed to delete report.');
      }
    });
  }

  // Hap modalin dhe vendos userId
  openGenerateModal(userId: number) {
    this.selectedUserId = userId;
    const today = new Date();
    this.selectedMonth = today.getMonth() + 1;
    this.selectedYear = today.getFullYear();
    this.showGenerateModal = true;
  }

  // Mbyll modalin
  closeGenerateModal() {
    this.showGenerateModal = false;
  }

  // Thirr backend për të gjeneruar raportin
  generateMonthlyReport() {
    // if (this.role !== 'administrator' && this.role !== 'hr' && this.role !== 'hrmanagement' && this.role !== 'coo') {
    //   alert('You do not have permission to generate reports.');
    //   return;
    // }

    if (!this.selectedMonth || !this.selectedYear) {
      alert('Please select month and year.');
      return;
    }

    this.reportService.generateMonthlyReportForUser(
      this.selectedUserId,
      this.selectedMonth,
      this.selectedYear
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          // alert('Monthly report generated successfully.');
          this.loadUserReports(); // rifresko listën
          this.closeGenerateModal();
        } else {
          alert(res.message || 'Failed to generate report.');
        }
      },
      error: (err) => {
        console.error('Error generating report:', err);
        alert(this.extractBackendErrors(err));
      }
    });
  }


  // 🔹 Shfaq raportin (mund të hapet në modal ose faqe të re)
  viewReport(monthlyReportId: number): void {
    console.log("monthlyReportId", monthlyReportId)
    this.router.navigate([`/dashboard/monthlyReport/${monthlyReportId}`]);
  }

  // 🔹 Shkarko raportin (nëse backend e kthen si blob)
  // Export to Excel
  exportMonthlyReportExcel(monthlyReportId: number) {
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

        dailyReports.forEach((r: any) => {
          wsData.push([
            new Date(r.date).toLocaleDateString('en-GB'),
            r.project_name || '',
            r.manager_name || '',
            r.work_process || '',
            r.description || '',
            r.volume || '',
            r.daily_net_salary || '',
          ]);
        });

        wsData.push([]);
        wsData.push(['', '', '', '', 'Total Volume', monthlyReport.total_volume || '']);
        wsData.push(['', '', '', '', 'Total Salary', monthlyReport.total_daily_salary || '']);

        // Krijo fletën Excel
        const worksheet = XLSX.utils.aoa_to_sheet(wsData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Report');

        // Eksporto në file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, `Monthly_Report_${monthlyReport.employee.name}_${monthlyReport.month}_${monthlyReport.year}.xlsx`);
      },
      error: (err) => {
        console.error('Error fetching monthly report:', err);
        alert('Error generating Excel file');
      },
    });
  }

  // Export to PDF

  exportMonthlyReportPDF(monthlyReportId: number) {
    this.reportService.getMonthlyReport(monthlyReportId).subscribe({
      next: (res: any) => {
        if (!res.success) {
          alert(res.message || 'Failed to fetch monthly report');
          return;
        }

        const { monthlyReport, dailyReports } = res;

        const doc = new jsPDF();

        // Titulli
        doc.setFontSize(14);
        doc.text('Monthly Report', 14, 15);

        // Meta info
        doc.setFontSize(11);
        doc.text(`Employee: ${monthlyReport.employee?.name || ''}`, 14, 25);
        doc.text(`Month/Year: ${monthlyReport.month}/${monthlyReport.year}`, 14, 32);

        // Përgatisim tabelën
        const tableData = dailyReports.map((r: any) => [
          new Date(r.date).toLocaleDateString('en-GB'),
          r.project_name || '',
          r.manager_name || '',
          r.work_process || '',
          r.description || '',
          r.volume || '',
          r.daily_net_salary || '',
        ]);

        autoTable(doc, {
          startY: 40,
          head: [['Date', 'Project', 'Manager', 'Work Process', 'Description', 'Volume', 'Net Salary']],
          body: tableData,
          styles: { fontSize: 9 },
          headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
        });

        // Totals
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        doc.text(`Total Volume: ${monthlyReport.total_volume || '0'}`, 14, finalY);
        doc.text(`Total Salary: ${monthlyReport.total_daily_salary || '0'}`, 14, finalY + 7);

        doc.save(`Monthly_Report_${monthlyReport.employee.name}_${monthlyReport.month}_${monthlyReport.year}.pdf`);
      },
      error: (err) => {
        console.error('Error fetching monthly report:', err);
        alert('Error generating PDF file');
      },
    });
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

    this.reportService.updateReport(this.editingReport.report_id, this.editingReport).subscribe({
      next: (res) => {
        console.log('Report updated successfully', res);
        this.showEditModal = false;
        this.loadUserReports(); // rifresko listën e raporteve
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
      msg = 'Failed to update report.';
    }

    return msg.trim();
  }


  get filteredDailyReports() {
    const term = this.searchDailyTerm.trim().toLowerCase();

    if (!term) return this.dailyReports;

    return this.dailyReports.filter(r => {
      return (
        r.report_id?.toString().includes(term) ||              // id
        r.volume?.toString().includes(term) ||                // volume
        r.daily_net_salary?.toString().includes(term) ||      // net salary
        r.description?.toLowerCase().includes(term) ||        // description
        r.work_process?.toLowerCase().includes(term) ||       // work process
        r.manager?.name?.toLowerCase().includes(term) ||      // manager name
        (r.is_closed ? 'closed' : 'open').includes(term)      // status
      );
    });
  }

  updateDailyPagination() {
    const filtered = this.filteredDailyReports;
    this.totalDailyPages = Math.ceil(filtered.length / this.dailyReportsPerPage);
    if (this.currentDailyPage > this.totalDailyPages) this.currentDailyPage = 1;
    const start = (this.currentDailyPage - 1) * this.dailyReportsPerPage;
    const end = start + this.dailyReportsPerPage;
    this.paginatedDailyReports = filtered.slice(start, end);
  }

  goToDailyPage(page: number) {
    if (page < 1 || page > this.totalDailyPages) return;
    this.currentDailyPage = page;
    this.updateDailyPagination();
  }
  get filteredMonthlyReports() {
    const term = this.searchMonthlyTerm.trim().toLowerCase();
    if (!term) return this.monthlyReports;
    console.log(this.monthlyReports)
    return this.monthlyReports.filter(r =>
      r.employee_id?.toString().includes(term) ||
      r.manager_id?.toString().includes(term) ||
      r.project_id?.toString().includes(term) ||
      r.month?.toString().includes(term) ||
      r.year?.toString().includes(term) ||
      r.total_volume?.toString().includes(term) ||
      r.total_daily_salary?.toString().includes(term) ||
      (r.created_at ? new Date(r.created_at).toLocaleDateString().includes(term) : false)
    );
  }

  updateMonthlyPagination() {
    const filtered = this.filteredMonthlyReports;
    this.totalMonthlyPages = Math.ceil(filtered.length / this.monthlyReportsPerPage);
    if (this.currentMonthlyPage > this.totalMonthlyPages) this.currentMonthlyPage = 1;
    const start = (this.currentMonthlyPage - 1) * this.monthlyReportsPerPage;
    const end = start + this.monthlyReportsPerPage;
    this.paginatedMonthlyReports = filtered.slice(start, end);

  }

  goToMonthlyPage(page: number) {
    if (page < 1 || page > this.totalMonthlyPages) return;
    this.currentMonthlyPage = page;
    this.updateMonthlyPagination();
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
  viewReports(date: string) {
    this.router.navigate(['/dashboard/reportdettail'], {
      queryParams: {
        date: date,
      }
    });
  }
  loadAvailableMonthsByUser() {
    this.reportService.getMonthlyReportMonthsByUser(this.userId)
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
  // viewMonthlyReportsDetail(month: string) {
  //   // Hiq hapësirat boshe nga fillimi/fundi
  //   month = month.trim();
  //   console.log('Sending to month:', month);

  //   const [monthName, year] = month.split(' ');
  //   const monthIndex = this.getMonthIndex(monthName) + 1; // 0-based → 1-based
  //   const monthParam = `${monthIndex}/${year}`; // p.sh. "12/2025"

  //   console.log('Sending to backend:', monthParam);

  //     this.router.navigate(['/dashboard/employee-reports'], { queryParams: { month: monthParam } });

  // }
  viewMonthlyReportsDetail(month: string) {
    // Hiq hapësirat boshe nga fillimi/fundi
    month = month.trim();
    console.log('Sending month:', month);

    // Ndarja e muajit dhe vitit
    const [monthName, year] = month.split(' ');
    const monthIndex = this.getMonthIndex(monthName) + 1; // 0-based → 1-based
    const monthParam = `${monthIndex}/${year}`; // p.sh. "12/2025"

    // Merr userId nga localStorage ose nga service
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const role = currentUser?.role;

    console.log('Sending to backend view det:', monthParam, this.userId, role);

    // Navigimi me query params: month + userId
    this.router.navigate(['/dashboard/employee-reports'], {
      queryParams: {
        month: monthParam,
        userId: this.userId
      }
    });
  }

  getMonthIndex(monthName: string): number {
    const months = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
    ];
    return months.indexOf(monthName);
  }


  // onEditWorkingHoursChange() {

  //   if (!this.reportDateISO) return;

  //   const payload = {
  //     employee_id: this.editingReport.employee_id,
  //     working_hours: this.editingReport.working_hours,
  //     report_date: this.reportDateISO,
  //     status: this.editingReport.status,
  //   };

  //   console.log("onWorkingHoursChange payload", payload);
  //   this.reportService.calculateDailyNet(payload)
  //     .subscribe((res: any) => {
  //       if (res.success && res.data) {
  //         this.editingReport.daily_net_salary = res.data.daily_net_salary;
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
      case 'Raport':
        this.editingReport.working_hours = 8;
        this.editingReport.volume = 0;
        this.editingReport.work_process = this.editingReport.status;
        this.onEditWorkingHoursChange();
        break;

      case 'Mungese pa arsye':
      case 'Mungese me arsye':
      case 'Dite Pushimi':
        this.editingReport.working_hours = 0;
        this.editingReport.volume = 0;
        this.editingReport.work_process = 'Mungese pa arsye';
        this.onEditWorkingHoursChange();
        break;

      default: // Prezent
        this.editingReport.working_hours = null;
    }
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
  // Switch subtab
  // LOAD PROCESSES
  loadProcesses() {
    // Controlled
    this.processService.getMyControlledProcesses(this.userId).subscribe({
      next: (res: any) => {
        this.controlledProcesses = res.processes || [];
        if (this.activeProcessTab === 'controller') this.updateProcessPagination();
      },
      error: err => console.error(err)
    });

    // Responsible
    this.processService.getMyResponsibleProcesses(this.userId).subscribe({
      next: (res: any) => {
        this.responsibleProcesses = res.processes || [];
        if (this.activeProcessTab === 'responsible') this.updateProcessPagination();
      },
      error: err => console.error(err)
    });
  }

  // ---------------------------
  // SWITCH SUBTAB
  // ---------------------------
  changeProcessSubTab(tab: string) {
    this.activeProcessTab = tab;
    this.currentProcessPage = 1;
    this.updateProcessPagination();
  }

  // ---------------------------
  // PAGINATION & SEARCH
  // ---------------------------
  updateProcessPagination() {
    const data = this.activeProcessTab === 'controller'
      ? this.controlledProcesses
      : this.responsibleProcesses;

    let filtered = data.filter(p => {
      const ownerName = this.activeProcessTab === 'controller'
        ? p.controller_name || ''
        : p.responsible_name || '';
      const title = p.title || '';
      const description = p.description || '';

      const searchTerm = this.searchProcessTerm.toLowerCase();

      return ownerName.toLowerCase().includes(searchTerm) ||
        title.toLowerCase().includes(searchTerm) ||
        description.toLowerCase().includes(searchTerm);
    });

    const pageSize = 10;
    this.totalProcessPages = Math.ceil(filtered.length / pageSize);
    const start = (this.currentProcessPage - 1) * pageSize;
    this.paginatedProcesses = filtered.slice(start, start + pageSize);
  }


  goToProcessPage(page: number) {
    if (page < 1 || page > this.totalProcessPages) return;
    this.currentProcessPage = page;
    this.updateProcessPagination();
  }
  viewProcess(processId: number) {
    console.log("processId", processId)
    this.router.navigate(['/dashboard/process', processId]);
  }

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

const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';