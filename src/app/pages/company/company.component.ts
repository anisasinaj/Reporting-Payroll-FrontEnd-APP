import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import { CompanyService } from '../../services/companyService/company.service';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { DepartmentService } from '../../services/departmentService/department.service';
import { UserService } from '../../services/userService/users.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { ContractService } from '../../services/contractService/contract.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, RequiredAsteriskDirective],
  templateUrl: './company.component.html',
})
export class CompanyComponent {

  companies: any[] = [];
  paginatedCompanies: any[] = [];

  loading = false;
  errorMsg = '';
  successMsg = '';
  role: string = '';
  userRole: string = ''
  currentUserId: any;
  currentUserRole: string = ''; // roli i përdoruesit aktual
  // Search & Pagination
  searchText = '';
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  // Modal states
  showAddCompanyModal = false;
  showEditCompanyModal = false;
  showViewModal = false;

  newCompany = {
    nipt: '',
    name: '',
    description: '',
    address: '',
    city: '',
    country: ''
  };
  departments: any[] = [];
  editingCompany: any = {};
  viewingCompany: any = {};
  companyId: any;
  activeTab: 'companies' | 'departments' = 'companies';

  // Companies
  companySearchText = '';
  companyCurrentPage = 1;
  companyTotalPages = 1;

  // Departments
  showAddDepartmentModal = false;
  showEditDepartmentModal = false;
  departmentSearchText = '';
  departmentCurrentPage = 1;
  departmentTotalPages = 1;
  paginatedDepartments: any[] = [];
  newDepartment = {
    name: '',
    description: ''
  };
  editingDepartment: any = {};
  totalUsers: number = 0;
  users: any[] = [];
  totalProjects: number = 0;
  projects: any[] = [];
  totalContracts: number = 0;
  contracts: any[] = [];
  totalActiveProjects: number = 0;
  totalCompletedProjects: number = 0;
  activeProjects: any[] = [];
  inactiveProjects: any[] = [];
  projectStaff: any[] = [];
  permanentStaff: any[] = [];
  totalPermanentStaff: number = 0;
  totalProjectStaff: number = 0;
  totalDepartmentStaff: number = 0;
  departmentPermanentStaff: any[] = [];

  totalOngoingProjects = 0;
  totalClosedProjects = 0;
  totalAcceptedProjects = 0;
  totalPendingProjects = 0;
  constructor(private companyService: CompanyService, private router: Router,
    private departmentService: DepartmentService,
    private userService: UserService,
    private projectService: ProjectService,
    private contractService: ContractService,
    private location: Location
  ) { }

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    // this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.userRole = (user.role || '').toLowerCase();
    this.companyId = user.company_id || null;
    console.log("this.role ", this.role)
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    // this.loadCompanies();
    if (this.role === 'generalmanager') {
      this.loadCompanyById(this.companyId);

    }
    else {
      this.loadCompanies();
      this.loadDepartments();
      this.getAllUsers();
      this.getAllProjects();
      this.getAllContracts();
      this.getAllActiveProjects();
      this.getAllInactiveProjects();
      this.getAllProjectStaff();
      this.getAllPermanentStaff();
      this.getAllDepartmentPermanentStaff();
      this.fetchOngoingProjects();
      this.fetchClosedProjects();
      this.fetchAcceptedProjects();
      this.fetchPendingProjects();
    }
  }

  // ============================
  // Load Companies
  // ============================
  loadCompanies() {
    this.loading = true;

    this.companyService.getAllCompanies().subscribe({
      next: res => {
        this.companies = res?.companies || res;
        console.log("this.companies loadCompanies", this.companies)

        this.updateCompanyPagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load companies';
        this.loading = false;
      }
    });
  }

  loadCompanyById(id: number) {
    this.loading = true;

    this.companyService.getCompanyById(id).subscribe({
      next: (res: any) => {
        // Backend mund të kthejë objektin direkt ose në fushën 'company'
        this.companies = res?.company || res;

        this.loading = false;
        console.log("this.companies loadCompanyById", this.companies)
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load company';
        this.loading = false;
      }
    });
  }

  // ============================
  // Add Company
  // ============================
  addCompany() {
    this.companyService.addCompany(this.newCompany).subscribe({
      next: () => {
        this.successMsg = 'Company added successfully';
        this.showAddCompanyModal = false;
        this.newCompany = { nipt: '', name: '', description: '', address: '', city: '', country: '' };
        this.loadCompanies();
      },
      error: () => this.errorMsg = 'Failed to add company'
    });
  }

  // ============================
  // Edit Company
  // ============================
  openEditCompanyModal(c: any) {
    this.editingCompany = { ...c };
    this.showEditCompanyModal = true;
  }

  updateCompany() {
    this.companyService.updateCompany(this.editingCompany.company_id, this.editingCompany).subscribe({
      next: () => {
        this.successMsg = 'Company updated';
        this.showEditCompanyModal = false;
        this.loadCompanies();
      },
      error: () => this.errorMsg = 'Update failed'
    });
  }

  // ============================
  // View Company
  // ============================
  openViewCompany(id: number) {
    this.router.navigate(['/dashboard/companydettail', id]);
  }

  // ============================
  // Delete Company
  // ============================
  deleteCompany(id: number) {
    if (!confirm('Are you sure to delete this company?')) return;

    this.companyService.deleteCompany(id).subscribe({
      next: () => {
        this.successMsg = 'Company deleted';
        this.loadCompanies();
      },
      error: () => this.errorMsg = 'Delete failed'
    });
  }

  // ============================
  // Pagination
  // ============================
  updateCompanyPagination() {
    const search = this.searchText.toLowerCase();

    const filtered = this.companies.filter(c =>
      Object.values(c)
        .join(" ")
        .toLowerCase()
        .includes(search)
    );

    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedCompanies = filtered.slice(start, start + this.itemsPerPage);
  }

  goToCompanyPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updateCompanyPagination();
  }

  // ============================
  // Export Excel
  // ============================
  exportCompanyExcel(): void {
    const wsData: any[] = [
      ['Companies'],
      [],
      [
        'NIPT',
        'Name',
        'Employees',
        'Projects',
        'Contracts',
        'Description',
        'Address',
        'City',
        'Country'
      ]
    ];

    this.companies.forEach(c => {
      wsData.push([
        c.nipt || '',
        c.name || '',
        c.total_users || 0,
        c.total_projects || 0,
        c.total_contracts || 0,
        c.description || '',
        c.address || '',
        c.city || '',
        c.country || ''
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Companies');

    const filename = `Companies_${new Date().toLocaleDateString('en-GB')}.xlsx`;
    XLSX.writeFile(wb, filename);
  }


  // ============================
  // Export PDF (simple text)
  // ============================
  exportCompanyPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('Companies', 14, 15);

    const body = this.companies.map(c => [
      c.nipt || '',
      c.name || '',
      c.total_users || 0,
      c.total_projects || 0,
      c.total_contracts || 0,
      c.description || '',
      c.address || '',
      c.city || '',
      c.country || ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'NIPT',
        'Name',
        'Employees',
        'Projects',
        'Contracts',
        'Description',
        'Address',
        'City',
        'Country'
      ]],
      body: body,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [100, 149, 237] }
    });

    doc.save(`Companies_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  // ============================
  // Departments Methods
  // ============================
  loadDepartments() {
    this.loading = true;
    this.departmentService.getAllDepartments().subscribe({
      next: res => {
        this.departments = res?.departments || res;
        this.updateDepartmentPagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load departments';
        this.loading = false;
      }
    });
  }

  addDepartment() {
    this.departmentService.addDepartment(this.newDepartment).subscribe({
      next: () => {
        this.successMsg = 'Department added';
        this.showAddDepartmentModal = false;
        this.newDepartment = { name: '', description: '' };
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Failed to add department'
    });
  }

  openEditDepartmentModal(d: any) {
    this.editingDepartment = { ...d };
    this.showEditDepartmentModal = true;
  }

  updateDepartment() {
    this.departmentService.updateDepartment(this.editingDepartment.department_id, this.editingDepartment).subscribe({
      next: () => {
        this.successMsg = 'Department updated';
        this.showEditDepartmentModal = false;
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Update failed'
    });
  }

  deleteDepartment(id: number) {
    if (!confirm('Are you sure to delete this department?')) return;
    this.departmentService.deleteDepartment(id).subscribe({
      next: () => {
        this.successMsg = 'Department deleted';
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Delete failed'
    });
  }

  updateDepartmentPagination() {
    const search = this.departmentSearchText.toLowerCase();
    const filtered = this.departments.filter(d =>
      Object.values(d).join(' ').toLowerCase().includes(search)
    );
    this.departmentTotalPages = Math.ceil(filtered.length / this.itemsPerPage);
    this.departmentCurrentPage = Math.min(this.departmentCurrentPage, this.departmentTotalPages || 1);
    const start = (this.departmentCurrentPage - 1) * this.itemsPerPage;
    this.paginatedDepartments = filtered.slice(start, start + this.itemsPerPage);
  }

  goToDepartmentPage(page: number) {
    if (page < 1 || page > this.departmentTotalPages) return;
    this.departmentCurrentPage = page;
    this.updateDepartmentPagination();
  }

  exportDepartmentExcel() {
    const wsData: any[] = [
      ['Departments'], [], ['Name', 'Employees', 'Description']
    ];
    this.departments.forEach(d => wsData.push([d.name, d.total_users || 0, d.description]));
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Departments');
    XLSX.writeFile(wb, `Departments_${new Date().toLocaleDateString('en-GB')}.xlsx`);
  }

  exportDepartmentPDF() {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFontSize(16);
    doc.text('Departments', 14, 15);
    const body = this.departments.map(d => [d.name, d.total_users || 0, d.description]);
    autoTable(doc, { startY: 25, head: [['Name', 'Employees', 'Description']], body, styles: { fontSize: 10 }, headStyles: { fillColor: [100, 149, 237] } });
    doc.save(`Departments_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }

  getAllUsers() {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        // Nëse backend kthen një fushë 'users' ose listën direkt
        this.users = res?.users || res;
        this.totalUsers = this.users.length;
        console.log('Total users:', this.totalUsers);
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.totalUsers = 0;
      }
    });
  }
  getAllProjects() {
    this.projectService.getAllProjects().subscribe({
      next: (res: any) => {
        console.log('Total projects:', res);
        // Nëse backend kthen një fushë 'projects' ose listën direkt
        this.projects = res?.projects || res;
        this.totalProjects = this.projects.length;

      },
      error: (err) => {
        console.error('Failed to load projects', err);
        this.totalProjects = 0;
      }
    });
  }
  getAllContracts() {
    this.contractService.getAllContracts().subscribe({
      next: (res: any) => {
        // Nëse backend kthen një fushë 'contracts' ose listën direkt
        this.contracts = res?.contracts || res;
        this.totalContracts = this.contracts.length;
        console.log('Total contracts:', this.totalContracts);
      },
      error: (err) => {
        console.error('Failed to load contracts', err);
        this.totalContracts = 0;
      }
    });
  }
  getAllActiveProjects() {
    this.projectService.getAllActiveProjects().subscribe({
      next: (res: any) => {
        this.activeProjects = res?.projects || res || [];
        this.totalActiveProjects = this.activeProjects.length;
        console.log('Total active projects:', this.totalActiveProjects);
      },
      error: (err) => {
        console.error('Failed to load active projects', err);
        this.totalActiveProjects = 0;
      }
    });
  }

  getAllInactiveProjects() {
    this.projectService.getAllCompletedProjects().subscribe({
      next: (res: any) => {
        this.inactiveProjects = res?.projects || res || [];
        this.totalCompletedProjects = this.inactiveProjects.length;
        console.log('Total inactive projects:', this.totalCompletedProjects);
      },
      error: (err) => {
        console.error('Failed to load inactive projects', err);
        this.totalCompletedProjects = 0;
      }
    });
  }
  getAllProjectStaff() {
    this.userService.getAllProjectStaff().subscribe({
      next: (res: any) => {
        this.projectStaff = res?.users || res || [];
        this.totalProjectStaff = this.projectStaff.length;
        console.log('Total project staff:', this.totalProjectStaff);
      },
      error: (err) => {
        console.error('Failed to load project staff', err);
        this.totalProjectStaff = 0;
      }
    });
  }
  getAllPermanentStaff() {
    this.userService.getAllPermanentStaff().subscribe({
      next: (res: any) => {
        this.permanentStaff = res?.users || res || [];
        this.totalPermanentStaff = this.permanentStaff.length;
        console.log('Total permanent staff:', this.totalPermanentStaff);
      },
      error: (err) => {
        console.error('Failed to load permanent staff', err);
        this.totalPermanentStaff = 0;
      }
    });
  }

  goToEmployees() {
    this.router.navigate(['/dashboard/users']);
  }

  goToProjects() {
    this.router.navigate(['/dashboard/projects']);
  }

  getAllDepartmentPermanentStaff() {
    this.userService.getAllDepartmentPermanentStaff().subscribe({
      next: (res: any) => {
        this.departmentPermanentStaff = res?.users || res || [];
        this.totalDepartmentStaff = this.departmentPermanentStaff.length;
        console.log('Total department permanent staff:', this.totalDepartmentStaff);
      },
      error: (err) => {
        console.error('Failed to load department permanent staff', err);
        this.totalDepartmentStaff = 0;
      }
    });
  }
  fetchOngoingProjects() {
    this.projectService.getAllOngoingProjects().subscribe(res => {
      if (res?.success) {
        this.totalOngoingProjects = res.total || res.projects?.length || 0;
        this.updateTotalProjects();
      }
    });
  }

  fetchClosedProjects() {
    this.projectService.getAllClosedProjects().subscribe(res => {
      if (res?.success) {
        this.totalClosedProjects = res.total || res.projects?.length || 0;
        this.updateTotalProjects();
      }
    });
  }

  fetchAcceptedProjects() {
    this.projectService.getAllAcceptedProjects().subscribe(res => {
      if (res?.success) {
        this.totalAcceptedProjects = res.total || res.projects?.length || 0;
        this.updateTotalProjects();
      }
    });
  }

  fetchPendingProjects() {
    this.projectService.getAllPendingProjects().subscribe(res => {
      if (res?.success) {
        this.totalPendingProjects = res.total || res.projects?.length || 0;
        this.updateTotalProjects();
      }
    });
  }
  updateTotalProjects() {
    this.totalProjects =
      this.totalOngoingProjects +
      this.totalClosedProjects +
      this.totalAcceptedProjects +
      this.totalPendingProjects;
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
