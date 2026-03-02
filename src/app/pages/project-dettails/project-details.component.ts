import { ChangeDetectorRef, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../services/projectService/projects.service';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/userService/users.service';
import { FormsModule, NgForm } from '@angular/forms';
import { ReportService } from '../../services/reportService/report.service';
import { ProjectUpdateModalComponent } from '../project-update-modal/project-update-modal.component';
import { DailyReportService } from '../../services/daily-report/daily-report.service';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { CurrencyService } from '../../services/currencyService/currency.service';
import { Location } from '@angular/common';
import { CategoryService } from '../../services/categoryService/category.service';
import { ProcessService } from '../../services/processService/process.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { CompanyService } from '../../services/companyService/company.service';
import { SubsService } from '../../services/subsService/subs.service';
@Component({
  selector: 'app-project-details',
  imports: [CommonModule, RouterModule, FormsModule, ProjectUpdateModalComponent, RequiredAsteriskDirective],
  templateUrl: './project-details.component.html',
})
export class ProjectDetailsComponent implements OnInit {
  @ViewChild('projectForm') projectForm!: NgForm;

  activeTab: string = 'daily';
  tooltipMessage!: string;
  selectedCurrency: 'ALL' | 'EUR' = 'ALL';
  reportDates: any[] = [];
  project: any;
  managers: any[] = [];
  users: any[] = [];
  totalUsers: any;
  projectId: any;
  role: any;
  selectedManagerId: number | null = null;
  showModal = false;
  editingReport = false;
  newReport: any = {};
  // per modalin
  managerUsers: any[] = [];
  showAssignModal = false;
  showBulkReportModal = false;
  assignType: 'employee' | 'manager' = 'employee';
  availableUsers: any[] = [];
  selectedIds: number[] = [];
  currentUserId: number = 0;
  searchTerm: string = '';
  selectedUsers: any[] = [];
  reports: any[] = [];
  managerId: number = 0;
  todayDisplay!: string; // per UI
  todayISO!: string;     // per backend
  nextDayDisplay!: string;
  // Shtoni variablat e reja per pagination
  managersPerPage = 5; // sa managers ne nje faqe
  currentManagerPage = 1;
  totalManagerPages = 1;
  paginatedManagers: any[] = [];
  projectManager: any = null;
  usersPerPage = 25; // sa users ne nje faqe
  currentUserPage = 1;
  totalUserPages = 1;
  paginatedUsers: any[] = [];
  // Pagination & filter per daily reports
  searchDailyTerm: string = '';
  currentDailyPage: number = 1;
  dailyReportsPerPage: number = 100;
  totalDailyPages: number = 1;
  paginatedDailyReports: any[] = [];
  reportDateISO: string | null = null;
  reportDeadline: any;
  // Pagination & filter per monthly reports
  searchMonthlyTerm: string = '';
  currentMonthlyPage: number = 1;
  monthlyReportsPerPage: number = 100;
  totalMonthlyPages: number = 1;
  paginatedMonthlyReports: any[] = [];
  searchManagerTerm: string = '';
  searchUserTerm: string = '';
  dailyReports: any[] = [];
  monthlyReports: any[] = [];
  selectedProject: any = null;
  updateModalVisible = false;
  filteredMonthlyReportsArray: any[] = [];
  isUploading: boolean = false;
  uploadProgressText: string = "";
  countdown: string = '';
  intervalId: any;
  countdownProject: string = '';
  currentPage: number = 1;
  pageSize: number = 100; // 25 raporte per faqe
  totalPages: number = 1;
  paginatedReports: any[] = [];
  paginatedReportDates: any[] = [];
  monthlyGroups: any[] = [];
  paginatedMonthlyGroups: any[] = [];
  monthlyPageSize = 100;
  currentMonth: any;
  currentYear: any;
  showGenerateModal = false;
  selectedProjectId: any;
  selectedMonth: any;
  selectedYear: any;
  searchCategoryTerm = '';
  categories: any[] = [];
  paginatedCategories: any[] = [];
  currentCategoryPage = 1;
  categoryPageSize = 100;
  totalCategoryPages = 1;
  searchProcessTerm = '';
  processes: any[] = [];
  paginatedProcesses: any[] = [];
  currentProcessPage = 1;
  processPageSize = 100;
  totalProcessPages = 1;
  showCategoryModal = false;
  processUsers: any[] = [];

  editingCategory = false; // true kur jemi në edit
  newCategory: any = {
    category_name: '',
    project_id: null
  };
  showProcessModal: boolean = false;
  editingProcess: boolean = false;
  newProcess: any = {
    description: '',
    title: null,
    total_quantity: null,
    measurement_unit: null,
    category_id: null,
    responsible_id: null,
    controller_id: null,
    link: null,
    created_by: null
  };

  addingCategoryInline = false;
  showInlineError = false;
  categoriesWithProcesses: any[] = [];
  expandedCategories: { [key: number]: boolean } = {};
  addingProcessFromCategory = false;
  selectedCategory: any = null;
  newProject: any = {};
  showProjectModal = false;
  editingProject: boolean = false;
  companies: any[] = [];
  subsidiaries: any[] = [];
  selectedOrg: any = null;
  filteredManagers: any[] = [];
  projects: any[] = []; // Array me të gjitha projektet
  projectsList: any[] = [];
  currentProjectIndex: number = 0;
  hasNextProjectFlag: boolean = false;
  hasPreviousProjectFlag: boolean = false;
  hasNextProject: boolean = false;
  hasPreviousProject: boolean = false;
  companyId: any;
  currentUserSubsId: any;
  currentUser: any;
  canEditLinkField = false;
  responsibleSearch: string = '';
  controllerSearch: string = '';

  filteredResponsibleUsers: any[] = [];
  filteredControllerUsers: any[] = [];
  months = [
    { name: 'January', value: 1 },
    { name: 'February', value: 2 },
    { name: 'March', value: 3 },
    { name: 'April', value: 4 },
    { name: 'May', value: 5 },
    { name: 'June', value: 6 },
    { name: 'July', value: 7 },
    { name: 'August', value: 8 },
    { name: 'September', value: 9 },
    { name: 'October', value: 10 },
    { name: 'November', value: 11 },
    { name: 'December', value: 12 }
  ];
  constructor(
    private route: ActivatedRoute,
    private projectsService: ProjectService,
    private userService: UserService,
    private reportService: ReportService,
    private dailyReportService: DailyReportService,
    private projectReprtService: ProjectReportService,
    private currencyService: CurrencyService,
    private subsService: SubsService,
    private location: Location,
    private projectService: ProjectService,
    private router: Router,
    private companyService: CompanyService,
    private categoryService: CategoryService,
    private processService: ProcessService
  ) { }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    this.currentUserId = user.user_id;
    this.role = (user.role || '').toLowerCase();
    this.currentMonth = new Date().getMonth() + 1; // 1–12
    this.currentYear = new Date().getFullYear();
    this.companyId = user?.company_id || null;
    this.currentUserSubsId = user?.subs_id || '';
    // Vendos deadline + todayISO korrekt bazuar ne oren aktuale
    this.setReportDeadline();
    this.loadProcessUsers();
    this.route.paramMap.subscribe(params => {
      this.projectId = +params.get('id')!;
      this.loadProjectByRole();  // Funksion i ri
    });
    this.route.paramMap.subscribe(params => {
      this.projectId = +params.get('id')!;

      // Përditëso currentProjectIndex sipas projektit aktual
      this.currentProjectIndex = this.projectsList.findIndex(
        p => p.project_id === this.projectId
      );

      this.loadProjectDetails(this.projectId);
    });
    if (this.projectId) {
      this.loadReports();
      this.loadProjectReports();
      this.loadProjectDetails(this.projectId);
      this.getManagersFromProject(this.projectId);
      this.getUsersFromProject();
      this.loadReportDates();
      this.loadProjectYears(this.projectId);
      this.loadProjectCategories();
      this.loadProjectProcesses();
      this.updateLinkPermission();
    }
    // this.projectsService.getAllProjects().subscribe((res: any) => {
    //   console.log('Projects response:', res);  // 👈 shiko çfarë kthehet
    //   // Sigurohuni që projectsList është array
    //   this.projectsList = res.projects || [];

    //   // Gjej index e projektit aktual
    //   this.currentProjectIndex = this.projectsList.findIndex(
    //     p => p.project_id == this.projectId
    //   );
    //   this.updateNextPreviousFlags();
    // });
    // Merr id e projektit aktual


    // Update countdown çdo sekonde
    this.updateCountdown();
    setInterval(() => this.updateCountdown(), 1000);
    this.updateProjectCountdown();
    setInterval(() => this.updateProjectCountdown(), 1000);
  }


  setReportDate() {
    const now = new Date();
    const reportDate = new Date();

    // Para ores 12:00 → raport i dites se kaluar
    if (now.getHours() < 12) {
      // Para ores 12:00, raportimi i sotem i referohet dites se kaluar
      reportDate.setDate(now.getDate() - 1);
    }
    // 1️⃣ Formati per FRONTEND (UI)
    // this.todayISO = reportDate.toLocaleDateString('en-US', {
    //   day: '2-digit',
    //   month: 'short'
    // });

  }

  openAddReportModal(userId: number) {
    this.editingReport = false;
    this.newReport = {
      employee_id: userId,
      project_id: this.projectId,
      manager_id: this.currentUserId,
      description: '',
      work_process: '',
      volume: '',
      daily_net_salary: ''
    };
    this.showModal = true;
  }

  // Mbyll modalin
  closeModal() {
    this.showModal = false;
  }

  openBulkReportModal() {
    // Llogarit daten FIX per popup
    const now = new Date();
    const reportDate = new Date();

    if (now.getHours() < 12) {
      // Para ores 12:00, raportimi i sotem i referohet dites se kaluar
      reportDate.setDate(now.getDate() - 1);
    }

    this.reportDateISO = reportDate.toISOString().split("T")[0];

    console.log("📌 Report date captured for popup:", this.reportDateISO);

    this.reportService.getUsersWithoutTodayReport(
      this.currentUserId,
      this.projectId,
      this.reportDateISO   // perdor daten e popup-it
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
            // salary_currency: 'ALL',  // ✅ default ALL
            salary_currency: u.currency || 'ALL',
            exchange_rate: null
          }
        }));
        console.log(" this.managerUsers", this.managerUsers)
        this.showBulkReportModal = true;
      },
      error: () => alert("Error loading reports.")
    });
  }



  closeBulkReportModal() {
    this.showBulkReportModal = false;
    this.reportDateISO = null;
  }
  loadReports() {
    this.reportService.getAllReports().subscribe({
      next: (res: any) => {
        this.reports = res?.reports || [];
        // console.log('Loaded reports:', this.reports);
      },
      error: (err) => console.error('Failed to load reports:', err)
    });
  }

  hasReport(userId: number): boolean {
    return this.reports.some(report => report.employee_id === userId && report.report_status);
  }

  saveReport() {
    // Kontroll lokal ne frontend
    if (
      !this.newReport.employee_id ||
      !this.newReport.description ||
      !this.newReport.volume ||
      !this.newReport.daily_net_salary ||
      !this.newReport.work_process
    ) {
      alert('⚠️ Please fill in all required fields before submitting.');
      return;
    }

    this.reportService.addReport(this.newReport).subscribe({
      next: (res: any) => {
        // Nese backend-i dergon sukses
        if (res.success) {
          // alert('✅ Report created successfully!');
          console.log('Report created successfully:', res);

          this.showModal = false;
          this.loadUserReports(this.newReport.employee_id);
        } else {
          // Nese backend-i dergon sukses = false
          alert(`❌ ${res.message || 'Failed to create report.'}`);
        }
      },
      error: (err) => {
        console.error('Error creating report:', err);

        // Shfaq mesazhin qe vjen nga backend (nese ekziston)
        if (err.error && err.error.message) {
          alert(`❌ ${err.error.message}`);
        }
        else if (err.error && err.error.errors) {
          // Nese backend-i dergon nje array me errora (p.sh. Sequelize ValidationErrors)
          const messages = err.error.errors.map((e: any) => e.message).join('\n');
          alert(`❌ Validation error:\n${messages}`);
        }
        else {
          alert('❌ An unexpected error occurred while creating the report.');
        }
      }
    });
  }


  loadUserReports(userId: any): void {
    if (!userId) return; // sigurohu qe kemi userId

    this.reportService.getReportsByEmployee(userId).subscribe({
      next: (res: any) => {
        // Backend te jep objekt { success: true, reports: [...] }
        this.reports = res.reports || [];
        console.log("Loaded employee reports:", this.reports);

        // Opsionale: mund ta perditesosh direkt boolean per is_closed
        this.reports.forEach(report => {
          report.is_closed = !!report.is_closed; // sigurohemi qe eshte boolean
        });
      },
      error: (err) => {
        console.error('Error loading employee reports:', err);
        this.reports = [];
      }
    });
  }

  filteredUsers() {
    const term = this.searchTerm.toLowerCase();
    return this.availableUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
    );
  }

  addToSelected(user: any) {
    if (!this.selectedUsers.find((u) => u.user_id === user.user_id)) {
      this.selectedUsers.push(user);
    }
  }

  removeFromSelected(user: any) {
    this.selectedUsers = this.selectedUsers.filter(
      (u) => u.user_id !== user.user_id
    );
  }


  loadProjectDetails(projectId: number) {
    this.projectsService.getProjectById(projectId).subscribe(
      res => {
        if (res.success) {
          this.project = res.project;
        } else {
          this.project = null;
          this.users = []
        }
      },
      error => {
        if (error.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error('Error fetching project:', error);
        }
      }
    );
  }


  getManagersFromProject(projectId: number) {
    this.projectsService.getManagersByProjectId(projectId).subscribe(res => {
      if (res.success) {
        this.managers = res.managers;
        this.projectManager = this.managers.length > 0 ? this.managers[0] : null;
        this.totalManagerPages = Math.ceil(this.managers.length / this.managersPerPage);
        this.updateManagerPagination();
      } else {
        this.managers = [];
      }
    });
  }
  isProjectManager(): boolean {
    return this.projectManager && this.currentUserId === this.projectManager.user_id;
  }
  isProjectManagerOrAdmin(): boolean {
    return (
      this.role === 'administrator' ||
      (this.projectManager && this.currentUserId === this.projectManager.user_id)
    );
  }

  getUsersFromProject() {
    this.userService.getUsersByProject(this.projectId).subscribe(res => {
      if (res.success) {
        this.users = res.assignments;
        this.totalUsers = this.users.length;
        this.totalUserPages = Math.ceil(this.users.length / this.usersPerPage);
        this.updateUserPagination();
      } else {
        this.users = [];
      }
    });
  }

  removeManager(managerId: number) {
    if (!this.projectId) return;

    if (confirm('Are you sure you want to remove this manager from the project?')) {
      this.projectsService.removeManagerFromProject(this.projectId, managerId).subscribe({
        next: (res) => {
          if (res.success) {
            // ✅ Sukses: rifresko listen e menaxhereve
            // this.getManagersFromProject(this.projectId);

            // Opsional: gjithashtu mund te hiqni menaxherin nga array lokal
            this.managers = this.managers.filter(m => m.user_id !== managerId);

            // alert(res.message || 'Manager removed successfully');
          } else {
            alert(res.message || 'Failed to remove manager');
          }
        },
        error: (err) => {
          console.error(err);
          alert(err.error?.message || 'Something went wrong. Please try again.');
        }
      });
    }
    this.getManagersFromProject(this.projectId);
  }

  removeUserFromProject(employeeId: number, managerId: number) {
    if (!confirm('Are you sure you want to remove this user from the project?')) return;
    console.log("employeeId,managerId", employeeId, managerId)
    this.projectsService.removeUserFromProject(this.projectId, employeeId, managerId)
      .subscribe({
        next: (res) => {
          if (res.success) {
            // alert(res.message || 'User removed successfully');

            // Rifreskon listen e punonjesve pa reload faqen
            // this.getUsersFromProject();

          } else {
            alert(res.message || 'Failed to remove user');
          }
        },
        error: (err) => {
          console.error(err);
          alert(err.error?.message || 'Something went wrong');
        }
      });
    this.getUsersFromProject();
  }

  // ============================================================
  // 🔹 Open modal for assigning
  // ============================================================
  openAssignModal(type: 'employee' | 'manager') {
    this.assignType = type;
    this.showAssignModal = true;
    this.selectedIds = [];

    // Merr listen e userave per perzgjedhje
    this.userService.getAllUsers().subscribe(res => {
      if (res.success) {
        this.availableUsers = type === 'employee'
          ? res.users.filter((u: any) => u.role === 'Employee')
          : res.users.filter((u: any) => u.role === 'Manager');
      }
    });
  }

  closeAssignModal() {
    this.showAssignModal = false;
    this.selectedIds = [];
    this.selectedUsers = [];
    this.searchTerm = '';
  }


  assignToProject() {
    if (this.selectedUsers.length === 0) {
      alert('Please select at least one user.');
      return;
    }

    const ids = this.selectedUsers.map((u) => u.user_id);

    // ⚠️ Kontrollo qe te jete zgjedhur menaxheri kur shton punonjes
    if (this.assignType === 'employee' && !this.selectedManagerId) {
      alert('Please select a manager for the employee(s).');
      return;
    }

    // 📦 Pergatit body sipas tipit te assign
    const body =
      this.assignType === 'employee'
        ? { employee_ids: ids, manager_id: this.selectedManagerId! }
        : { manager_ids: ids };

    const obs =
      this.assignType === 'employee'
        ? this.projectsService.assignEmployeeToProject(this.projectId, body)
        : this.projectsService.assignManagerToProject(this.projectId, ids);

    obs.subscribe({
      next: (res: any) => {
        if (res.success) {
          // Kontrollo nese ka results per te dhene mesazhe individuale
          if (res.results && res.results.length > 0) {
            res.results.forEach((r: any) => {
              if (!r.success) {
                // Mesazhet e veçanta per çdo user/manager qe nuk mund te shtohet
                alert(r.message);
              }
            });
          } else {
            // Nese nuk ka mesazhe individuale, shfaq suksesin e pergjithshem
            // alert(`${this.assignType === 'employee' ? 'Employees' : 'Managers'} added successfully`);
          }

          // Rifresko listat pas assign
          this.closeAssignModal();
          this.getManagersFromProject(this.projectId);
          this.getUsersFromProject();
        } else {
          alert(res.message || 'Failed to assign.');
        }
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Something went wrong. Please try again.');
      }
    });
  }


  allReportsValid(): boolean {
    // Kthen true vetem nese çdo perdorues ka plotesuar te gjitha fushat
    return this.managerUsers.every((u: any) =>
      u.report &&
      u.report.work_process?.trim() &&
      u.report.volume != null &&
      u.report.daily_net_salary != null
    );
  }
  // 🔹 Pagination Functions
  updateManagerPagination() {
    const filtered = this.filteredManagers;
    this.totalManagerPages = Math.ceil(filtered.length / this.managersPerPage);
    if (this.currentManagerPage > this.totalManagerPages) this.currentManagerPage = 1;
    const start = (this.currentManagerPage - 1) * this.managersPerPage;
    const end = start + this.managersPerPage;
    this.paginatedManagers = filtered.slice(start, end);
  }
  goToManagerPage(page: number) {
    if (page < 1 || page > this.totalManagerPages) return;
    this.currentManagerPage = page;
    this.updateManagerPagination();
  }
  get filteredUsersp() {
    const term = this.searchUserTerm.toLowerCase();
    return this.users.filter(u =>
      u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
    );
  }

  updateUserPagination() {
    const filtered = this.filteredUsersp;
    this.totalUserPages = Math.ceil(filtered.length / this.usersPerPage);
    if (this.currentUserPage > this.totalUserPages) this.currentUserPage = 1;
    const start = (this.currentUserPage - 1) * this.usersPerPage;
    const end = start + this.usersPerPage;
    this.paginatedUsers = filtered.slice(start, end);
  }

  goToUserPage(page: number) {
    if (page < 1 || page > this.totalUserPages) return;
    this.currentUserPage = page;
    this.updateUserPagination();
  }
  // get filteredManagers() {
  //   const term = this.searchManagerTerm.toLowerCase();
  //   return this.managers.filter(m =>
  //     m.name.toLowerCase().includes(term) || m.email.toLowerCase().includes(term)
  //   );
  // }
  openUpdateModal(project: any) {
    this.selectedProject = { ...project }; // kopjo per te shmangur ndryshime direkte
    this.updateModalVisible = true;
  }

  loadProjectReports(): void {
    this.reportService.getReportsByProject(this.projectId).subscribe({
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
    this.projectReprtService.getMonthlyProjectReportsByProject(this.projectId).subscribe({
      next: (res: any) => {
        this.monthlyReports = res.monthlyReport || [];
        this.filteredMonthlyReportsArray = [...this.monthlyReports];
        this.updateMonthlyPagination();
        console.log("paginatedMonthlyReports:", this.paginatedMonthlyReports);
      },
      error: (err) => {
        console.error('Error loading employee reports:', err);
      }
    });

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
    const term = this.searchMonthlyTerm?.trim().toLowerCase();
    if (!term) return this.filteredMonthlyReportsArray; // perdor array te mbushur
    return this.filteredMonthlyReportsArray.filter(r =>
      r.employee?.name?.toLowerCase().includes(term) ||
      r.manager?.name?.toLowerCase().includes(term) ||
      r.project?.name?.toLowerCase().includes(term) ||
      r.month?.toString().includes(term) ||
      r.year?.toString().includes(term) ||
      r.total_volume?.toString().includes(term) ||
      r.total_daily_salary?.toString().includes(term)
    );
  }


  updateMonthlyPagination() {
    this.totalMonthlyPages = Math.ceil(this.monthlyGroups.length / this.monthlyPageSize);

    if (this.currentMonthlyPage > this.totalMonthlyPages) {
      this.currentMonthlyPage = this.totalMonthlyPages || 1;
    }

    const start = (this.currentMonthlyPage - 1) * this.monthlyPageSize;
    const end = start + this.monthlyPageSize;

    this.paginatedMonthlyGroups = this.monthlyGroups.slice(start, end);
  }

  goToMonthlyPage(page: number) {
    if (page < 1 || page > this.totalMonthlyPages) return;

    this.currentMonthlyPage = page;
    this.updateMonthlyPagination();
  }

  onCurrencyChange() {
    if (!this.reportDateISO) return;

    // Konverto string YYYY-MM-DD ne Date object
    const dateObj = new Date(this.reportDateISO);

    if (this.selectedCurrency === 'EUR') {
      this.currencyService.getCurrencyByDate(dateObj).subscribe(
        (res: any) => {
          console.log("res", res)
          // Merr exchange_rate nga response
          const rate = res?.data?.[0]?.exchange_rate ?? null;
          console.log("rate", rate)
          this.managerUsers.forEach(user => {
            user.report.salary_currency = 'EUR';
            user.report.exchange_rate = rate;

            // Kalkulim fillestar
            this.calculateSalaryInALL(user);
          });
        },
        err => {
          console.error('Error fetching exchange rate', err);
          this.managerUsers.forEach(user => {
            user.report.salary_currency = 'EUR';
            user.report.exchange_rate = null;
            user.report.daily_net_salary = null;
          });
        }
      );
    } else {
      // ALL selected
      this.managerUsers.forEach(user => {
        user.report.salary_currency = 'ALL';
        user.report.daily_net_salary_eur = null;
        user.report.exchange_rate = null;
      });
    }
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
        process_id: u.report.process_id,
        volume: u.report.volume,
        working_hours: u.report.working_hours,
        daily_net_salary: u.report.daily_net_salary,
        daily_net_salary_eur: u.report.daily_net_salary_eur,
        salary_currency: u.report.salary_currency,
        exchange_rate: u.report.exchange_rate
      }))
    };
    console.log("payload", payload)
    this.isUploading = true;
    this.uploadProgressText = "Saving reports... Please wait.";

    this.dailyReportService.bulkAddReports(payload).subscribe(
      (res: any) => {
        this.isUploading = false;
        if (res.success) {
          alert(res.message);
          this.showBulkReportModal = false;
          this.loadProjectProcesses();
          this.loadProjectReports();
          this.loadReportDates();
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

  // Kthim: A ka te pakten 1 user me EUR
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
  updateProjectCountdown() {
    if (!this.project?.end_date) {
      this.countdownProject = '';
      return;
    }

    const now = new Date();

    // Marrim daten e projektit dhe i vendosim oren 00:00 te dites pas
    const endDate = new Date(this.project.end_date);
    endDate.setDate(endDate.getDate() + 1); // dita pas end_date
    endDate.setHours(0, 0, 0, 0); // ora 00:00

    let diff = endDate.getTime() - now.getTime();

    if (diff <= 0) {
      this.countdownProject = 'Ended';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * (1000 * 60 * 60 * 24);

    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * (1000 * 60 * 60);

    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * (1000 * 60);

    const seconds = Math.floor(diff / 1000);

    this.countdownProject = `${days} days ${hours} hours ${minutes} minutes ${seconds} seconds`;
  }

  loadReportDates() {
    this.reportService.getProjectDates(this.projectId).subscribe(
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

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedReportDates = this.reportDates.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  viewReports(date: string) {
    this.router.navigate(['/dashboard/projectreportdettail'], {
      queryParams: {
        date: date,
        projectId: this.projectId   // merr vleren e projectId nga component
      }
    });
  }
  loadProjectYears(projectId: number) {
    this.reportService.getProjectMonths(projectId).subscribe({
      next: (res: any) => {
        if (res.success && res.monthlyReports) {
          this.monthlyGroups = res.monthlyReports;     // ← lista origjinale
          this.updateMonthlyPagination();    // ← llogarit faqet
        } else {
          this.monthlyGroups = [];
          this.paginatedMonthlyGroups = [];
        }
      },
      error: err => {
        console.error("Error loading project years:", err);
        this.monthlyGroups = [];
        this.paginatedMonthlyGroups = [];
      }
    });
  }

  viewMonthlyReportsDetail(month: number, year: number) {
    // if (!year || !this.projectId) {
    //   console.error("Year or projectId is missing.");
    //   return;
    // }
    console.log(month, year)
    this.router.navigate(
      ['/dashboard/yearlyProjectReport'],
      {
        queryParams: {
          projectId: this.projectId,

          year: year,
          month: month,
        }
      }
    );
  }

  getMonthIndex(monthName: string): number {
    const months = [
      'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
      'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nentor', 'Dhjetor'
    ];
    return months.indexOf(monthName);
  }

  onWorkingHoursChange(user: any) {
    if (!this.reportDateISO) return;

    const payload = {
      employee_id: user.user_id,
      working_hours: user.report.working_hours,
      report_date: this.reportDateISO,
      status: user.report.status,
      project_id: this.projectId,
    };
    this.reportService.calculateDailyNet(payload)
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


  // Kthen true nese fusha duhet te jete readonly
  isReadonlyWorkingHours(status: string): boolean {
    return status !== 'Prezent';
  }

  // Kthen vleren default sipas statusit
  getDefaultWorkingHours(user: any): number {
    switch (user.report.status) {
      case 'Leje':
      case 'Raport':
      case 'Mungese me arsye':
        return 8;
      case 'Mungese pa arsye':
        return 0;
      default: // Prezent
        return user.report.working_hours || null;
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

  // Hap modalin dhe vendos projectId
  openGenerateModal(projectId: number) {
    this.selectedProjectId = projectId;
    const today = new Date();
    this.selectedMonth = today.getMonth() + 1;
    this.selectedYear = today.getFullYear();
    this.showGenerateModal = true;
  }

  closeGenerateModal() {
    this.showGenerateModal = false;
  }

  // Gjenero raportin mujor për project
  generateMonthlyReport() {
    // if (this.role !== 'administrator' && this.role !== 'hr' && this.role !== 'hrmanagement' && this.role !== 'coo') {
    //   alert('You do not have permission to generate reports.');
    //   return;
    // }

    if (!this.selectedMonth || !this.selectedYear) {
      alert('Please select month and year.');
      return;
    }

    this.reportService.generateMonthlyReportForProject(
      this.selectedProjectId,
      this.selectedMonth,
      this.selectedYear
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          // alert('Monthly report generated successfully.');
          this.loadProjectReports(); // rifresko listën e raporteve të projektit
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
  onWorkingHoursInput(user: any, event: any) {
    // Thirr validate
    this.validateWorkingHours(user, event);

    // Pas validimit, thirr onWorkingHoursChange
    this.onWorkingHoursChange(user);
  }
  goBack() {
    this.router.navigate(['/dashboard/projects']);
  }

  goForward() {
    window.history.forward();
  }
  updateCategoryPagination() {
    const filtered = this.categories.filter(c =>
      c.category_name.toLowerCase().includes(this.searchCategoryTerm.toLowerCase())
    );

    this.totalCategoryPages = Math.ceil(filtered.length / this.categoryPageSize) || 1;
    this.goToCategoryPage(1, filtered);
  }

  goToCategoryPage(page: number, filteredData?: any[]) {
    if (page < 1 || page > this.totalCategoryPages) return;

    this.currentCategoryPage = page;

    const data = filteredData || this.categories;
    const start = (page - 1) * this.categoryPageSize;
    const end = start + this.categoryPageSize;

    this.paginatedCategories = data.slice(start, end);
  }
  updateProcessPagination() {
    const filtered = this.processes.filter(p =>
      p.description.toLowerCase().includes(this.searchProcessTerm.toLowerCase())
    );

    this.totalProcessPages = Math.ceil(filtered.length / this.processPageSize) || 1;
    this.goToProcessPage(1, filtered);
  }

  goToProcessPage(page: number, filteredData?: any[]) {
    if (page < 1 || page > this.totalProcessPages) return;

    this.currentProcessPage = page;

    const data = filteredData || this.processes;
    const start = (page - 1) * this.processPageSize;
    const end = start + this.processPageSize;

    this.paginatedProcesses = data.slice(start, end);
  }
  loadProjectCategories(): void {
    this.categoryService.getCategoriesByProjectId(this.projectId).subscribe({
      next: (res: any) => {
        this.categories = res.categories || [];
        console.log('this.categories', this.categories);
        this.updateCategoryPagination();
      },
      error: (err) => {
        console.error('Error loading project categories:', err);
      }
    });
  }


  // loadProjectProcesses(): void {
  //   this.processService.getProcessesByProjectId(this.projectId).subscribe({
  //     next: (res: any) => {
  //       this.processes = res.processes || [];
  //       console.log('this.processes', this.processes);
  //       this.updateProcessPagination();
  //     },
  //     error: (err) => {
  //       console.error('Error loading project processes:', err);
  //     }
  //   });
  // }

  loadProjectProcesses(): void {
    this.processService.getProcessesByProjectId(this.projectId).subscribe({
      next: (res: any) => {
        this.categoriesWithProcesses = res.processes || [];
        console.log('categoriesWithProcesses', this.categoriesWithProcesses);
      },
      error: (err) => {
        console.error('Error loading project processes:', err);
      }
    });
  }
  // Hap modal për Add
  openCreateCategoryModal(): void {
    this.editingCategory = false;
    this.newCategory = { category_name: '', project_id: this.projectId };
    this.showCategoryModal = true;
  }

  // Hap modal për Edit
  openEditCategoryModal(category: any): void {
    this.editingCategory = true;
    this.newCategory = { ...category }; // kopjo objektin për edit
    this.showCategoryModal = true;
  }

  // Mbyll modal
  closeCategoryModal(): void {
    this.showCategoryModal = false;
  }

  // Ruaj category (Add ose Update)
  saveCategory(): void {
    if (this.editingCategory) {
      // 🔹 UPDATE CATEGORY
      this.categoryService.updateCategory(this.newCategory.category_id, this.newCategory)
        .subscribe({
          next: (res: any) => {
            console.log('Category updated', res);
            // this.loadProjectCategories(); // rifreskon tabelën
            this.loadProjectProcesses();
            this.closeCategoryModal();    // mbyll modalin
          },
          error: (err) => console.error('Error updating category', err)
        });
    } else {
      // 🔹 CREATE CATEGORY
      const payload = {
        ...this.newCategory,
        project_id: this.projectId,
        created_by: this.currentUserId   // ✅ shtojmë created_by
      };

      this.categoryService.addCategory(payload)
        .subscribe({
          next: (res: any) => {
            console.log('Category created', res);
            // this.loadProjectCategories(); // rifreskon tabelën
            this.loadProjectProcesses();
            this.closeCategoryModal();    // mbyll modalin
          },
          error: (err) => console.error('Error creating category', err)
        });
    }
  }

  deleteCategory(categoryId: number): void {
    if (!confirm('Are you sure you want to delete this category?')) {
      return; // përdoruesi anulloi fshirjen
    }

    this.categoryService.deleteCategory(categoryId).subscribe({
      next: (res: any) => {
        // Pas fshirjes, rifresko listën e kategorive
        this.paginatedCategories = this.paginatedCategories.filter(
          category => category.category_id !== categoryId
        );
        console.log('Category deleted successfully');
        this.loadProjectProcesses();
      },
      error: (err) => {
        console.error('Error deleting category:', err);
        alert('Failed to delete category. Please try again.');
      }
    });
  }

  // Open create modal
  // openCreateProcessModal(): void {
  //   this.editingProcess = false;
  //   this.newProcess = { description: '', category_id: null };
  //   this.showProcessModal = true;
  // }
  openCreateProcessModal(): void {
    this.editingProcess = false;
    this.newProcess = {
      description: '',
      title: null,
      total_quantity: null,
      measurement_unit: null,
      category_id: null,
      responsible_id: null,
      controller_id: null,
      created_by: this.currentUserId
    };

    this.showProcessModal = true;

    this.newCategory = { category_name: '' };
    this.addingCategoryInline = false;
  }


  // Open edit modal
  async openEditProcessModal(processId: number) {
    this.editingProcess = true;

    try {
      // 1️⃣ ngarko user-at për dropdown
      if (!this.processUsers.length) {
        await this.loadProcessUsers();
      }

      // 2️⃣ thirr backend për process me relations
      const res: any = await this.processService.getProcessById(processId).toPromise();
      if (!res.success) throw new Error(res.message);

      const process = res.process;

      // 3️⃣ vendos vlerat në modal
      this.newProcess = {
        process_id: process.process_id,
        title: process.title,
        description: process.description,
        total_quantity: process.total_quantity,
        measurement_unit: process.measurement_unit,
        category_id: process.category_id,
        responsible_id: process.responsible_id,  // 400
        controller_id: process.controller_id,    // 378
        link: process.link,
        created_by: process.created_by
      };
      this.updateLinkPermission();
      this.showProcessModal = true;

      console.log("this.newProcess", this.newProcess);
      console.log("processUsers", this.processUsers);

    } catch (err) {
      console.error("Failed to load process:", err);
      alert("Failed to load process for editing.");
    }
  }



  // Close modal
  closeProcessModal(): void {
    this.showProcessModal = false;
    this.editingProcess = false;
    this.addingProcessFromCategory = false;
    this.selectedCategory = null;
  }

  // Save process (create/update)
  saveProcess(processForm: any): void {
    if (!processForm.valid) {
      // Do të tregohen gabimet tek <small class="text-danger">
      return; // mos vazhdo me backend
    }
    const payload = {
      description: this.newProcess.description,
      title: this.newProcess.title,
      total_quantity: this.newProcess.total_quantity,
      measurement_unit: this.newProcess.measurement_unit,
      category_id: this.newProcess.category_id,
      responsible_id: this.newProcess.responsible_id,
      controller_id: this.newProcess.controller_id,
      link: this.newProcess.link,
      created_by: this.currentUserId
    };

    console.log("payload", payload)
    if (this.editingProcess) {
      // UPDATE PROCESS
      this.processService.updateProcess(this.newProcess.process_id, payload).subscribe({
        next: res => {
          console.log('Process updated', res);
          this.loadProjectProcesses(); // rifresko tabelën e proceseve
          this.closeProcessModal();
        },
        error: err => {
          console.error('Error updating process', err);
          alert('Failed to update process. Please try again.');
        }
      });
    } else {
      // CREATE PROCESS
      this.processService.addProcess(payload).subscribe({
        next: res => {
          console.log('Process created', res);
          this.loadProjectProcesses(); // rifresko tabelën e proceseve
          this.closeProcessModal();
        },
        error: err => {
          console.error('Error creating process', err);
          alert('Failed to create process. Please try again.');
        }
      });
    }
  }


  // Delete process
  deleteProcess(processId: number): void {
    if (!confirm('Are you sure you want to delete this process?')) return;

    this.processService.deleteProcess(processId).subscribe({
      next: res => {
        this.paginatedProcesses = this.paginatedProcesses.filter(p => p.process_id !== processId);
        console.log('Process deleted successfully');
      },
      error: err => console.error('Error deleting process:', err)
    });
  }



  onCategoryChange() {
    if (this.newProcess.category_id === 'add_category') {
      this.addingCategoryInline = true;
      this.newProcess.category_id = null;
      this.newCategory = { category_name: '' };
    }
  }


  saveCategoryInline() {
    if (!this.newCategory.category_name) return; // check input

    const payload = {
      category_name: this.newCategory.category_name,
      project_id: this.projectId,
      created_by: this.currentUserId
    };

    this.categoryService.addCategory(payload).subscribe({
      next: (res: any) => {
        console.log('Category created', res);

        // ✅ krijo array të ri për Angular change detection
        this.categories = [...this.categories, {
          category_id: res.category_id,
          category_name: res.category_name
        }];
        this.loadProjectCategories();
        // zgjedh automatikisht kategorinë e re
        this.newProcess.category_id = res.category_id;

        // reset input
        this.addingCategoryInline = false;
        this.newCategory = { category_name: '' };
      },
      error: (err) => console.error('Error adding category', err)
    });
  }



  cancelAddCategoryInline() {
    this.addingCategoryInline = false;
    this.newCategory = { category_name: '' };
  }

  onProcessChange(selectedTitle: string, user: any) {
    const selectedProcess = this.processes.find(p => p.title === selectedTitle);
    if (selectedProcess) {
      user.report.process_id = selectedProcess.process_id;
    } else {
      user.report.process_id = null;
    }
  }

  // onProcessSelect(user: any) {
  //   if (user.report.selectedProcess) {
  //     user.report.work_process = user.report.selectedProcess.title;
  //     user.report.process_id = user.report.selectedProcess.process_id;
  //   } else {
  //     user.report.work_process = '';
  //     user.report.process_id = null;
  //   }

  // }

  viewProcess(processId: number) {
    console.log("processId", processId)
    this.router.navigate(['/dashboard/process', processId]);
  }
  toggleCategory(categoryId: number) {
    this.expandedCategories[categoryId] =
      !this.expandedCategories[categoryId];
  }
  openCreateProcessModalCategory(category: any) {
    this.showProcessModal = true;
    this.editingProcess = false;
    this.addingProcessFromCategory = true;

    this.selectedCategory = category;

    this.newProcess = {
      title: '',
      description: '',
      total_quantity: null,
      measurement_unit: '',
      responsible_id: null,
      controller_id: null,
      category_id: category.category_id
    };
  }

  loadProcessUsers() {
    this.userService.getNonEmployeeUsers().subscribe({
      next: (res) => {
        this.processUsers = res?.users || res || [];
        this.processUsers = this.processUsers.sort((a, b) => {
          if (a.name.toLowerCase() < b.name.toLowerCase()) return -1;
          if (a.name.toLowerCase() > b.name.toLowerCase()) return 1;
          return 0;
        });
        this.filteredResponsibleUsers = [...this.processUsers];
        this.filteredControllerUsers = [...this.processUsers];
      },
      error: (err) => {
        console.error('Error loading process users', err);
      }
    });
  }
  getRoleLabel(role: string): string {
    switch (role) {
      case 'AdmEmployee':
        return 'Employee Permanent';
      case 'GeneralManager':
        return 'General Manager';
      case 'AdmManager':
        return 'Manager Permanent';
      case 'HRManagement':
        return 'HR Management';
      default:
        return role; // fallback
    }
  }

  openUpdateProjectModal(project: any) {
    console.log('Project received for update:', project);

    this.editingProject = true;
    this.showProjectModal = true;

    // 1️⃣ Kopjo projektin (MOS e lidh direkt me listën)
    this.newProject = { ...project };
    this.projectId = project.project_id;

    // 🔒 Ruaj manager-in aktual
    const currentManagerId = project.manager_id;

    // 2️⃣ Ngarko companies
    this.companyService.getAllCompanies().subscribe({
      next: (cRes: any) => {
        if (cRes.success) {
          this.companies = cRes.companies;
        }

        // 3️⃣ Ngarko subsidiaries
        this.subsService.getAllSubs().subscribe({
          next: (sRes: any) => {
            if (sRes.success) {
              this.subsidiaries = sRes.subs;
            }

            // 4️⃣ Vendos selectedOrg sipas project-it
            this.setSelectedOrgForUpdate();

            // 5️⃣ Ngarko MANAGERS (NJË HERË)
            this.userService.getUsersByRole(['manager', 'hrmanagement','admmanager']).subscribe({
              next: (uRes: any) => {
                if (uRes.success) {
                  this.managers = uRes.users;
                }

                // 6️⃣ Filtrim sipas company / subs
                this.onOrgChange(true);

                // 7️⃣ FORCE Angular të mbajë manager-in aktual
                setTimeout(() => {
                  this.newProject.manager_id = currentManagerId;
                });

                console.log('Filtered managers after update:', this.filteredManagers);
              },
              error: err => console.error('Error loading managers', err)
            });
          },
          error: err => console.error('Error loading subsidiaries', err)
        });
      },
      error: err => console.error('Error loading companies', err)
    });
  }

  closeProjectModal() {
    this.showProjectModal = false;
  }

  saveProject() {
    if (!this.projectForm) return;

    if (this.projectForm.invalid) {
      // Marko të gjitha fushat si touched për të shfaqur mesazhet e gabimeve
      Object.values(this.projectForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return; // Ndal dërgimin derisa të plotësohen fushat required
    }
    console.log("newProject", this.newProject)
    const request = this.editingProject
      ? this.projectService.updateProject(this.newProject.project_id, this.newProject)
      : this.projectService.addProject(this.newProject);

    if (!this.editingProject) {
      this.newProject.created_from = this.currentUserId; // krijuesi
    }
    console.log("editingProject", this.editingProject)
    request.subscribe({
      next: (res: any) => {
        if (res.success) {
          console.log(this.editingProject ? 'Project updated:' : 'Project added:', res.message);
          this.loadProjectDetails(this.projectId);
          this.getManagersFromProject(this.projectId);
          this.showProjectModal = false;
        } else {
          console.warn(this.editingProject ? 'Update failed:' : 'Add failed:', res.message);
          alert(res.message || 'Operation failed. See console for details.');
        }
      },
      error: (err) => {
        console.error(this.editingProject ? 'Error updating project:' : 'Error adding project:', err);
        alert(this.extractBackendErrors(err));
      }
    });
  }
  onOrgChange(isUpdate: boolean = false) {
    if (!this.selectedOrg) return;

    const currentManagerId = this.newProject.manager_id;

    // 🔥 gjithmonë rifillo nga lista e plotë
    this.filteredManagers = [];

    if (this.selectedOrg.type === 'company') {
      this.newProject.company_id = this.selectedOrg.company_id;
      this.newProject.subs_id = null;

      this.filteredManagers = this.managers.filter(
        m => m.company_id == this.newProject.company_id
      );
    }

    if (this.selectedOrg.type === 'subs') {
      this.newProject.company_id = this.selectedOrg.company_id;
      this.newProject.subs_id = this.selectedOrg.subs_id;

      this.filteredManagers = this.managers.filter(
        m => m.subs_id == this.newProject.subs_id
      );
    }

    // ✅ NË UPDATE: siguro që manager-i aktual ekziston në dropdown
    if (isUpdate && currentManagerId) {
      const exists = this.filteredManagers.some(
        m => m.user_id == currentManagerId
      );

      if (!exists) {
        const manager = this.managers.find(
          m => m.user_id == currentManagerId
        );
        if (manager) {
          this.filteredManagers = [...this.filteredManagers, manager];
        }
      }

      // 🔒 FORCE Angular ta mbajë value
      setTimeout(() => {
        this.newProject.manager_id = currentManagerId;
      });
    } else {
      this.newProject.manager_id = '';
    }
  }
  setSelectedOrgForUpdate() {
    if (this.newProject.subs_id) {
      // SUBSIDIARY
      this.selectedOrg = {
        type: 'subs',
        subs_id: this.newProject.subs_id,
        company_id: this.newProject.company_id
      };
    } else if (this.newProject.company_id) {
      // COMPANY
      this.selectedOrg = {
        type: 'company',
        company_id: this.newProject.company_id
      };
    }
  }
  compareOrg(o1: any, o2: any): boolean {
    if (!o1 || !o2) return false;

    if (o1.type !== o2.type) return false;

    if (o1.type === 'company') return o1.company_id === o2.company_id;
    if (o1.type === 'subs') return o1.subs_id === o2.subs_id;

    return false;
  }

  get minEndDate(): string {
    return this.newProject.start_date || '';
  }

  deleteProject(projectId: number) {
    if (!confirm('Are you sure you want to delete this project?')) return;

    this.projectService.deleteProject(projectId).subscribe({
      next: () => {
        console.log('Project deleted');

        // nëse je në details page
        this.router.navigate(['/dashboard/projects']);
      },
      error: (err) => console.error(err),
    });
  }
  // NEXT PROJECT
  goToNextProject() {
    if (this.currentProjectIndex < this.projectsList.length - 1) {
      const nextProject = this.projectsList[this.currentProjectIndex + 1];
      this.router.navigate(['/dashboard/projects', nextProject.project_id]);
    }
  }


  goToPreviousProject() {
    if (this.currentProjectIndex > 0) {
      const prevProject = this.projectsList[this.currentProjectIndex - 1];
      this.router.navigate(['/dashboard/projects', prevProject.project_id]);
    }
  }




  private updateNextPreviousFlags() {
    this.hasPreviousProject = this.currentProjectIndex > 0;
    this.hasNextProject = this.currentProjectIndex < this.projectsList.length - 1;
  }


  // Opsionale: disable butonat në fillim/fund
  // hasNextProject(): boolean {
  //   return this.projectId < this.projects.length - 1;
  // }

  // hasPreviousProject(): boolean {
  //   return this.projectId > 0;
  // }

  loadProjectByRole() {
    // Vendos listën e projekteve sipas rolit
    if (['administrator', 'hr', 'hrmanagement'].includes(this.role)) {
      this.projectsService.getAllProjects().subscribe(res => {
        this.setupProjectsList(res.projects);
      });
    } else if (['manager', 'admmanager'].includes(this.role)) {
      this.fetchProjectsByManager();
    } else if (this.role === 'generalmanager') {
      this.fetchProjectsByCompany();
    } else if (['employee', 'admemployee'].includes(this.role)) {
      this.fetchProjectsByEmploye();
    } else if (this.role === 'countrymanager') {
      this.fetchProjectsBySubs();
    }
  }

  setupProjectsList(projects: any[]) {
    this.projectsList = projects || [];

    // Gjej index e projektit aktual
    this.currentProjectIndex = this.projectsList.findIndex(
      p => p.project_id == this.projectId
    );

    // Përditëso flags për butonat next/previous
    this.updateNextPreviousFlags();

    // Nëse ke navigim të shpejtë, mund ta thërrasësh loadProjectDetails
    this.loadProjectDetails(this.projectId);
  }
  fetchProjectsByManager() {
    this.projectService.getProjectsByManagerId(this.currentUserId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projectsList = res.projects || [];
          console.log("projectsList (manager):", this.projectsList);

          // Marrim totalin e userave për çdo projekt
          this.projectsList.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = uRes?.assignments?.length || 0;
            });
          });

          this.currentProjectIndex = this.projectsList.findIndex(
            p => p.project_id === this.projectId
          );

          this.updateNextPreviousFlags();
          this.updatePagination();
        } else {
          this.projectsList = [];
        }
      },
      error: (err) => console.error('Error fetching projects by manager:', err),
    });
  }

  fetchProjectsByCompany() {
    this.projectService.getProjectsByCompany(this.companyId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projectsList = res.projects || [];
          console.log("projectsList (company):", this.projectsList);

          this.projectsList.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = uRes?.assignments?.length || 0;
            });
          });

          this.currentProjectIndex = this.projectsList.findIndex(
            p => p.project_id === this.projectId
          );

          this.updateNextPreviousFlags();
          this.updatePagination();
        } else {
          this.projectsList = [];
        }
      },
      error: (err) => console.error('Error fetching projects by company:', err),
    });
  }

  fetchProjectsBySubs() {
    this.projectService.getProjectsBySubs(this.currentUserSubsId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projectsList = res.projects || [];
          console.log("projectsList (subs):", this.projectsList);

          this.projectsList.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = uRes?.assignments?.length || 0;
            });
          });

          this.currentProjectIndex = this.projectsList.findIndex(
            p => p.project_id === this.projectId
          );

          this.updateNextPreviousFlags();
          this.updatePagination();
        } else {
          this.projectsList = [];
        }
      },
      error: (err) => console.error('Error fetching projects by subs:', err),
    });
  }

  fetchProjectsByEmploye() {
    this.projectService.getProjectsByEmployee(this.currentUserId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projectsList = res.projects || [];
          console.log("projectsList (employee):", this.projectsList);

          this.currentProjectIndex = this.projectsList.findIndex(
            p => p.project_id === this.projectId
          );

          this.updateNextPreviousFlags();
          this.updatePagination();
        } else {
          this.projectsList = [];
        }
      },
      error: (err) => console.error('Error fetching projects by employee:', err),
    });
  }
  onCategorySelect(user: any) {
    const category = user.report.selectedCategory;

    user.report.availableProcesses = category?.processes || [];

    // reset process kur ndryshon kategoria
    user.report.selectedProcess = null;
    user.report.work_process = null;
  }

  onProcessSelect(user: any) {
    const process = user.report.selectedProcess;

    if (process) {
      // kjo është e vetmja vlerë që shkon në backend
      user.report.work_process = process.title;
      user.report.process_id = user.report.selectedProcess.process_id;

    } else {
      user.report.work_process = null;
    }
  }

  canEditLink(): boolean {
    if (!this.currentUser) return false;

    const isAdminOrHr =
      this.currentUser.role === 'administrator' ||
      this.currentUser.role === 'hr';

    const isResponsible =
      this.newProcess?.responsible_id === this.currentUser.user_id;

    return isAdminOrHr || isResponsible;
  }

  onResponsibleChange() {
    this.updateLinkPermission();
  }

  updateLinkPermission() {
    if (!this.currentUser) {
      this.canEditLinkField = false;
      return;
    }

    const isAdminOrHr =
      this.currentUser.role === 'Administrator' ||
      this.currentUser.role === 'HR';

    const isResponsible =
      Number(this.newProcess?.responsible_id) ===
      Number(this.currentUser.user_id);

    this.canEditLinkField = isAdminOrHr || isResponsible;
  }
  filterResponsibleUsers() {
    const search = this.responsibleSearch.toLowerCase();

    this.filteredResponsibleUsers = this.processUsers.filter(u =>
      u.name.toLowerCase().includes(search)
    );
  }

  filterControllerUsers() {
    const search = this.controllerSearch.toLowerCase();

    this.filteredControllerUsers = this.processUsers.filter(u =>
      u.name.toLowerCase().includes(search)
    );
  }

}
