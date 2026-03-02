import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../services/clientService/client.service';
import { ContractService } from '../../services/contractService/contract.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { CompanyService } from '../../services/companyService/company.service';
import { DepartmentService } from '../../services/departmentService/department.service';
import { SubsService } from '../../services/subsService/subs.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
import { ProcessService } from '../../services/processService/process.service';
import { ReportService } from '../../services/reportService/report.service';
import { ViewChild, ElementRef } from '@angular/core';
import { Chart, ChartConfiguration, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';
import { UserService } from '../../services/userService/users.service';
import { CategoryService } from '../../services/categoryService/category.service';

Chart.register(ArcElement, Tooltip, Legend, DoughnutController);



@Component({
  selector: 'app-process-details',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './process-details.component.html',
})
export class ProcessDetailsComponent implements OnInit {
  @ViewChild('progressChart', { static: false }) progressChart!: ElementRef<HTMLCanvasElement>;

  chart: Chart | null = null;
  processId!: number;
  process: any = {};
  reports: any[] = [];
  loading = false;
  currentUserId: any;
  role: any;
  completedPercentage = 0;
  reportDates: any[] = [];

  currentPage = 1;
  pageSize = 10;
  totalPages = 0;

  paginatedReportDates: any[] = [];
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
  showProcessModal: boolean = false;
  editingProcess: boolean = false;
  processUsers: any[] = [];
  currentUser: any;
  canEditLinkField = false;
  paginatedProcesses: any[] = [];
  addingProcessFromCategory = false;
  selectedCategory: any = null;
  categories: any[] = [];
  projectId: any;
  categoryId: any
  canEditAllFields: boolean = false;          // Admin, GM, HR → edit all
  canEditExceptResponsible: boolean = false; // Manager → all except responsible
  canEditResponsible: boolean = false;       // Controller → only responsible
  constructor(
    private route: ActivatedRoute,
    private processService: ProcessService,
    private reportService: ReportService,
    private location: Location,
    private userService: UserService,
    private categoryService: CategoryService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || 0;
    this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    this.processId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProcessDetails();
    this.loadProcessReports();
    this.loadProcessUsers();
    this.updatePermissions();
    this.loadReportDatesByProcess(this.processId);
    // this.updateLinkPermission();

  }
  ngAfterViewInit(): void {
    // Këtu mund të shohim nëse canvas është gati
    console.log('Canvas element:', this.progressChart?.nativeElement);
  }

  loadProcessDetails() {
    this.loading = true;
    this.processService.getProcessById(this.processId).subscribe({
      next: (res: any) => {
        this.process = res.process;
        this.completedPercentage = Number(this.process.completion_percentage || 0);
        this.categoryId = res.process.category_id;
        console.log("this.process", this.process)
        this.loadCategoryDetails();
        // 🟢 Krijo grafikun vetëm kur kemi të dhëna dhe canvas
        setTimeout(() => this.createProgressChart(), 0);

        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
        if (err.status === 403 || err.error?.message === 'Forbidden') {
          this.router.navigate(['dashboard/myprofile']); // ridrejton tek My Profile
        }
      }

    });
  }

  loadCategoryDetails() {
    this.loading = true;
    this.categoryService.getCategoryById(this.categoryId).subscribe({
      next: (res: any) => {
        this.categories = res.category;
        this.projectId = res.category.project_id;
        console.log("this.res", res)
        this.loadProjectCategories();
        // 🟢 Krijo grafikun vetëm kur kemi të dhëna dhe canvas
        setTimeout(() => this.createProgressChart(), 0);

        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  loadProcessReports() {
    const currentUserId = this.currentUserId; // sigurohu që kjo është vendosur më parë

    this.reportService.getReportsByProcessId(this.processId, currentUserId).subscribe({
      next: (res: any) => {
        this.reports = res.reports || [];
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
  createProgressChart() {
    if (!this.progressChart) return;

    const completed = Number(this.process.completed_quantity) || 0;
    const total = Number(this.process.total_quantity) || 0;
    const remaining = Math.max(total - completed, 0);

    console.log('completed:', completed, 'total:', total, 'remaining:', remaining);

    if (this.chart) this.chart.destroy();

    this.chart = new Chart(this.progressChart.nativeElement, {
      type: 'doughnut', // 🔹 grafiku rrethor
      data: {
        labels: ['Completed', 'Remaining'],
        datasets: [
          {
            data: [completed, remaining],
            backgroundColor: ['#00A3B9', '#E0E0E0'],
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const value = ctx.raw as number;
                const percent = total ? ((value / total) * 100).toFixed(1) : '0';
                return `${ctx.label}: ${value} (${percent}%)`;
              }
            }
          }
        }
      }
    });
  }
  loadReportDatesByProcess(processId: number): void {
    this.reportService.getReportDatesByProcess(processId).subscribe({
      next: (res) => {
        if (res?.success && res?.reportDates) {
          console.log("res", res)
          this.reportDates = res.reportDates;
          this.totalPages = Math.ceil(this.reportDates.length / this.pageSize);
          this.updatePagination();
        } else {
          this.reportDates = [];
          this.paginatedReportDates = [];
        }
      },
      error: (err) => {
        console.error('Error loading report dates', err);
        this.reportDates = [];
        this.paginatedReportDates = [];
      }
    });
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
    this.router.navigate(['/dashboard/processreportdettail'], {
      queryParams: {
        date: date,
        processId: this.processId   // merr vleren e projectId nga component
      }
    });
  }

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
      // this.updateLinkPermission();
      this.updatePermissions();
      this.showProcessModal = true;

      console.log("this.newProcess", this.newProcess);
      console.log("processUsers", this.processUsers);

    } catch (err) {
      console.error("Failed to load process:", err);
      alert("Failed to load process for editing.");
    }
  }
  loadProcessUsers() {
    this.userService.getNonEmployeeUsers().subscribe({
      next: (res) => {
        this.processUsers = res?.users || res || [];
        this.processUsers.sort((a, b) => {
          const nameA = a.name.toLowerCase(); // vendosim në lowercase për krahasim të saktë
          const nameB = b.name.toLowerCase();
          if (nameA < nameB) return -1;
          if (nameA > nameB) return 1;
          return 0;
        });
      },
      error: (err) => {
        console.error('Error loading process users', err);
      }
    });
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
  onResponsibleChange() {
    // this.updateLinkPermission();
    this.updatePermissions();
  }
  deleteProcess(processId: number): void {
    if (!confirm('Are you sure you want to delete this process?')) return;

    this.processService.deleteProcess(processId).subscribe({
      next: res => {
        this.paginatedProcesses = this.paginatedProcesses.filter(p => p.process_id !== processId);
        console.log('Process deleted successfully');
        this.router.navigate(['/dashboard/projects', this.projectId]);
      },
      error: err => console.error('Error deleting process:', err)
    });
  }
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
          this.loadProcessDetails();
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
          this.loadProcessDetails();
          this.closeProcessModal();
        },
        error: err => {
          console.error('Error creating process', err);
          alert('Failed to create process. Please try again.');
        }
      });
    }
  }

  closeProcessModal(): void {
    this.showProcessModal = false;
    this.editingProcess = false;
    this.addingProcessFromCategory = false;
    this.selectedCategory = null;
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
  onCategorySelect(user: any) {
    const category = user.report.selectedCategory;

    user.report.availableProcesses = category?.processes || [];

    // reset process kur ndryshon kategoria
    user.report.selectedProcess = null;
    user.report.work_process = null;
  }
  onCategoryChange() {
    if (this.newProcess.category_id === 'add_category') {
      this.newProcess.category_id = null;
    }
  }
  loadProjectCategories(): void {
    this.categoryService.getCategoriesByProjectId(this.projectId).subscribe({
      next: (res: any) => {
        this.categories = res.categories || [];
        console.log('this.categories', this.categories);
        // this.updateCategoryPagination();
      },
      error: (err) => {
        console.error('Error loading project categories:', err);
      }
    });
  }
  // updatePermissions() {
  //   if (!this.currentUser) {
  //     this.canEditAllFields = false;
  //     this.canEditExceptResponsible = false;
  //     this.canEditResponsible = false;
  //     this.canEditLinkField = false;
  //     return;
  //   }

  //   const role = this.currentUser.role?.toLowerCase();
  //   const privilegedRoles = ['administrator', 'generalmanager', 'countrymanager', 'hr', 'hrmanagement'];

  //   // 🔹 1. Admin / GM / HR → mund të editojnë të gjitha fushat
  //   this.canEditAllFields = privilegedRoles.includes(role);

  //   // 🔹 2. Manager → mund të editojë gjithçka përveç responsible
  //   this.canEditExceptResponsible = role === 'manager';

  //   // 🔹 3. Controller → mund të ndryshojë responsible nëse është controller, pavarësisht rolit
  //   this.canEditResponsible =
  //     this.newProcess?.controller_id === this.currentUser.user_id ||
  //     this.canEditAllFields; // ose admin mund të editojë gjithashtu
  //   console.log("this.newProcess?.controller_id",this.newProcess?.controller_id)
  //   // 🔹 4. Responsible → mund të ndryshojë vetëm link, vetëm nëse nuk ka akses të tjera
  //   this.canEditLinkField =
  //     !this.canEditAllFields &&
  //     !this.canEditExceptResponsible &&
  //     !this.canEditResponsible &&
  //     Number(this.newProcess?.responsible_id) === Number(this.currentUser.user_id);
  // }
  // updatePermissions() {
  //   if (!this.currentUser) {
  //     this.canEditAllFields = false;
  //     this.canEditExceptResponsible = false;
  //     this.canEditResponsible = false;
  //     this.canEditLinkField = false;
  //     return;
  //   }

  //   const role = this.currentUser.role?.toLowerCase();
  //   const privilegedRoles = ['administrator', 'generalmanager', 'countrymanager', 'hr', 'hrmanagement'];

  //   // 1️⃣ Admin / GM / HR → mund të editojnë të gjitha fushat
  //   this.canEditAllFields = privilegedRoles.includes(role);

  //   // 2️⃣ Manager → mund të ndryshojë gjithçka përveç responsible
  //   this.canEditExceptResponsible = role === 'manager';

  //   // 3️⃣ Controller → mund të ndryshojë responsible, ose admin mund gjithashtu
  //   this.canEditResponsible =
  //     Number(this.newProcess?.controller_id) === Number(this.currentUser.user_id) ||
  //     this.canEditAllFields;

  //   // 4️⃣ Responsible vetë → mund të ndryshojë vetëm link
  //   this.canEditLinkField =
  //     (!this.canEditAllFields &&
  //       !this.canEditExceptResponsible &&
  //       Number(this.newProcess?.responsible_id) === Number(this.currentUser.user_id));

  //   console.log("Permissions:", {
  //     canEditAllFields: this.canEditAllFields,
  //     canEditExceptResponsible: this.canEditExceptResponsible,
  //     canEditResponsible: this.canEditResponsible,
  //     canEditLinkField: this.canEditLinkField
  //   });
  // }
  updatePermissions() {
    if (!this.currentUser) {
      this.canEditAllFields = false;
      this.canEditExceptResponsible = false;
      this.canEditResponsible = false;
      this.canEditLinkField = false;
      return;
    }

    const role = this.currentUser.role?.toLowerCase();
    const privilegedRoles = ['administrator', 'generalmanager', 'countrymanager', 'hr', 'hrmanagement'];

    // 1️⃣ Admin / GM / HR → mund të editojnë të gjitha fushat
    this.canEditAllFields = privilegedRoles.includes(role);

    // 2️⃣ Manager → mund të ndryshojë gjithçka përveç responsible
    this.canEditExceptResponsible = role === 'manager';

    // 3️⃣ Controller → mund të ndryshojë responsible, ose admin mund gjithashtu
    this.canEditResponsible =
      Number(this.newProcess?.controller_id) === Number(this.currentUser.user_id) ||
      this.canEditAllFields;

    // 4️⃣ Responsible vetë → mund të ndryshojë vetëm link, **për çdo rol**
    this.canEditLinkField =
      Number(this.newProcess?.responsible_id) === Number(this.currentUser.user_id);

    console.log("Permissions:", {
      canEditAllFields: this.canEditAllFields,
      canEditExceptResponsible: this.canEditExceptResponsible,
      canEditResponsible: this.canEditResponsible,
      canEditLinkField: this.canEditLinkField
    });
  }




  onControllerChange() {
    this.updatePermissions();
  }
}
