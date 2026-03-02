import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/userService/users.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { ContractService } from '../../services/contractService/contract.service';
import { SubsService } from '../../services/subsService/subs.service';
import { Location } from '@angular/common';
@Component({
  selector: 'app-subsidiary-dettail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subsidiary-dettail.component.html',
})
export class SubsidiaryDettailComponent implements OnInit {
  subsId!: number;

  // Subsidiary
  subs: any = {};

  // Tabs
  activeTab: string = 'users_admin';
  pageSize: number = 10;
  // Users
  users: any[] = [];
  adminUsers: any[] = [];
  employeeUsers: any[] = [];
  paginatedUsers: any[] = [];
  paginatedAdminUsers: any[] = [];
  paginatedEmployeeUsers: any[] = [];
  searchUserTerm: string = '';
  searchAdminTerm: string = '';
  searchEmployeeTerm: string = '';
  currentUserPage: number = 1;
  totalUserPages: number = 1;
  currentAdminPage: number = 1;
  totalAdminPages: number = 1;
  currentEmployeePage: number = 1;
  totalEmployeePages: number = 1;

  // Projects
  projects: any[] = [];
  paginatedOngoingProjects: any[] = [];
  paginatedClosedProjects: any[] = [];
  searchProjectTerm: string = '';
  currentProjectPage: number = 1;
  totalProjectPages: number = 1;
  pageSizeProject: number = 10;

  // Contracts
  contracts: any[] = [];
  paginatedContracts: any[] = [];
  searchContractTerm: string = '';
  currentContractPage: number = 1;
  totalContractPages: number = 1;

  activeProjects: any[] = [];
  inactiveProjects: any[] = [];
  projectStaff: any[] = [];
  permanentStaff: any[] = [];

  totalActiveProjects = 0;
  totalCompletedProjects = 0;
  totalProjectStaff = 0;
  totalPermanentStaff = 0;
  // 🎯 Tab tracking
  currentSubsPage = 1;
  itemsPerPageSubs = 5;
  searchSubsTerm = '';

  ongoingSubsProjects: any[] = [];
  closedSubsProjects: any[] = [];
  totalSubsPages = 1;
  // ==================== Search ====================
  searchSubsProjectTerm: string = '';

  // ==================== Pagination ====================
  currentSubsProjectPage: number = 1;
  totalSubsProjectPages: number = 1;
  itemsPerPageSubsProject: number = 10;


  acceptedSubsProjects: any[] = [];
  pendingSubsProjects: any[] = [];
  totalPendingSubsProjects: any;
  totalOngoingSubsProjects: any;
  totalClosedSubsProjects: any;
  totalAcceptedSubsProjects: any;
  // Projects
  activeProjectTab: 'ongoing' | 'closed' | 'accepted' | 'pending' = 'ongoing';
  ongoingProjects: any[] = [];
  closedProjects: any[] = [];
  acceptedProjects: any[] = [];
  pendingProjects: any[] = [];
  paginatedProjects: any[] = [];
  itemsPerPageProject = 10;
  // Subs Projects
  subsOngoingProjects: any[] = [];
  subsClosedProjects: any[] = [];
  subsAcceptedProjects: any[] = [];
  subsPendingProjects: any[] = [];

  totalSubsOngoingProjects = 0;
  totalSubsClosedProjects = 0;
  totalSubsAcceptedProjects = 0;
  totalSubsPendingProjects = 0;

  paginatedSubsProjects: any[] = [];
  activeSubsTab: 'ongoing' | 'closed' | 'accepted' | 'pending' = 'ongoing';

  constructor(
    private route: ActivatedRoute,
    private subsService: SubsService,
    private userService: UserService,
    private projectService: ProjectService,
    private contractService: ContractService,
    private router: Router,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.subsId = +this.route.snapshot.paramMap.get('id')!;
    if (this.subsId) {
      this.loadSubsidiary();
      this.loadUsers();
      this.loadProjects();
      this.loadContracts();
      this.getAllActiveProjectsBySubs();
      this.getAllCompletedProjectsBySubs();
      this.getAllProjectStaffBySubs();
      this.getAllPermanentStaffBySubs();
      this.getProjectsFromSubs();
      this.fetchSubsOngoingProjects();
      this.fetchSubsClosedProjects();
      this.fetchSubsAcceptedProjects();
      this.fetchSubsPendingProjects();
    }
  }

  // --- Load Subsidiary ---
  loadSubsidiary(): void {
    this.subsService.getSubsById(this.subsId).subscribe({
      next: (res: any) => this.subs = res.subs,
      error: () => console.error('Failed to load subsidiary')
    });
  }

  // --- Load Users ---
  loadUsers(): void {
    this.userService.getAllUsersBySubsId(this.subsId).subscribe({
      next: (res: any) => {
        this.users = res.users || [];
        // Separate admin and project-based users
        // this.adminUsers = this.users.filter(u => u.role?.toLowerCase() === 'admemployee');
        // this.employeeUsers = this.users.filter(u => u.role?.toLowerCase() === 'employee');
        this.employeeUsers = this.users.filter(u => {
          const role = u.role?.toLowerCase();
          return (role === 'employee' || role === 'manager' );
        });
        this.adminUsers = this.users.filter(u => {
          const role = u.role?.toLowerCase();
          return role !== 'employee' && role !== 'manager';
        });
        this.updateUserPagination();
        this.updateAdminPagination();
        this.updateEmployeePagination();
      },
      error: () => console.error('Failed to load users')
    });
  }

  // --- Pagination Methods ---
  updateUserPagination(): void {
    let filtered = this.users;
    if (this.searchUserTerm) {
      const term = this.searchUserTerm.toLowerCase();
      filtered = filtered.filter(u =>
        (u.name?.toLowerCase().includes(term)) ||
        (u.email?.toLowerCase().includes(term)) ||
        (u.role?.toLowerCase().includes(term))
      );
    }
    this.totalUserPages = Math.ceil(filtered.length / this.pageSize);
    this.currentUserPage = Math.min(this.currentUserPage, this.totalUserPages || 1);
    const start = (this.currentUserPage - 1) * this.pageSize;
    this.paginatedUsers = filtered.slice(start, start + this.pageSize);
  }

  updateAdminPagination(): void {
    let filtered = this.adminUsers;
    if (this.searchAdminTerm) {
      const term = this.searchAdminTerm.toLowerCase();
      filtered = filtered.filter(u => u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term));
    }
    this.totalAdminPages = Math.ceil(filtered.length / 10);
    this.currentAdminPage = Math.min(this.currentAdminPage, this.totalAdminPages || 1);
    const start = (this.currentAdminPage - 1) * 10;
    this.paginatedAdminUsers = filtered.slice(start, start + 10);
  }

  updateEmployeePagination(): void {
    let filtered = this.employeeUsers;
    if (this.searchEmployeeTerm) {
      const term = this.searchEmployeeTerm.toLowerCase();
      filtered = filtered.filter(u => u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term));
    }
    this.totalEmployeePages = Math.ceil(filtered.length / 10);
    this.currentEmployeePage = Math.min(this.currentEmployeePage, this.totalEmployeePages || 1);
    const start = (this.currentEmployeePage - 1) * 10;
    this.paginatedEmployeeUsers = filtered.slice(start, start + 10);
  }

  goToUserPage(page: number): void { this.currentUserPage = page; this.updateUserPagination(); }
  goToAdminPage(page: number): void { this.currentAdminPage = page; this.updateAdminPagination(); }
  goToEmployeePage(page: number): void { this.currentEmployeePage = page; this.updateEmployeePagination(); }

  // --- Load Projects ---
  loadProjects(): void {
    this.projectService.getProjectsBySubs(this.subsId).subscribe({
      next: (res: any) => {
        this.projects = res.projects || [];

        // Normalizo sot
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ongoing: any[] = [];
        const closed: any[] = [];

        this.projects.forEach(p => {
          let end = p.end_date ? new Date(p.end_date) : null;

          if (end) {
            end.setHours(0, 0, 0, 0);
          }

          if (!end) {
            // Pa end_date = ongoing
            ongoing.push(p);
          } else if (end <= today) {
            // End date ka kaluar → closed
            closed.push(p);
          } else {
            // End date në të ardhmen → ongoing
            ongoing.push(p);
          }
        });

        // Pagination (shembull 10)
        this.paginatedOngoingProjects = ongoing.slice(0, 10);
        this.paginatedClosedProjects = closed.slice(0, 10);
      },
      error: () => console.error('Failed to load projects')
    });
  }

  goToProjectPage(page: number): void {
    this.currentProjectPage = page;
    const ongoing = this.activeProjectTab === 'ongoing' ? this.projects.filter(p => !p.end_date) : this.projects.filter(p => p.end_date);
    this.totalProjectPages = Math.ceil(ongoing.length / 10);
    const start = (page - 1) * 10;
    if (this.activeProjectTab === 'ongoing') this.paginatedOngoingProjects = ongoing.slice(start, start + 10);
    else this.paginatedClosedProjects = ongoing.slice(start, start + 10);
  }

  // --- Load Contracts ---
  loadContracts(): void {
    this.contractService.getContractsBySubsId(this.subsId).subscribe({
      next: (res: any) => {
        this.contracts = res.contracts || [];
        this.paginatedContracts = this.contracts.slice(0, 10);
        this.totalContractPages = Math.ceil(this.contracts.length / 10);
      },
      error: () => console.error('Failed to load contracts')
    });
  }

  goToContractPage(page: number): void {
    this.currentContractPage = page;
    this.totalContractPages = Math.ceil(this.contracts.length / 10);
    const start = (page - 1) * 10;
    this.paginatedContracts = this.contracts.slice(start, start + 10);
  }

  // View Project
  viewProject(projectId: number): void {
    console.log('View project', projectId);
    this.router.navigate(['/dashboard/projects', projectId]);
  }
    viewContract(contractId: number): void {
    console.log('View contract', contractId);
    this.router.navigate(['/dashboard/contracts', contractId]);
  }

  get totalUsers(): number {
    return this.users.length;
  }

  get totalAdminUsers(): number {
    return this.adminUsers.length;
  }

  get totalEmployeeUsers(): number {
    return this.employeeUsers.length;
  }

  // updateProjectPagination(): void {
  //   let filtered = this.projects;
  //   if (this.searchProjectTerm) {
  //     const term = this.searchProjectTerm.toLowerCase();
  //     filtered = filtered.filter(p =>
  //       (p.name?.toLowerCase().includes(term)) ||
  //       (p.description?.toLowerCase().includes(term))
  //     );
  //   }

  //   this.totalProjectPages = Math.ceil(filtered.length / this.pageSizeProject);
  //   if (this.currentProjectPage > this.totalProjectPages) this.currentProjectPage = this.totalProjectPages || 1;

  //   const start = (this.currentProjectPage - 1) * this.pageSizeProject;
  //   const end = start + this.pageSizeProject;

  //   if (this.activeProjectTab === 'ongoing') {
  //     this.paginatedOngoingProjects = filtered.slice(start, end).filter(p => p.status === 'ongoing');
  //   } else {
  //     this.paginatedClosedProjects = filtered.slice(start, end).filter(p => p.status === 'closed');
  //   }
  // }
  updateContractPagination(): void {
    let filtered = this.contracts;
    if (this.searchContractTerm) {
      const term = this.searchContractTerm.toLowerCase();
      filtered = filtered.filter(c =>
        (c.name?.toLowerCase().includes(term)) ||
        (c.description?.toLowerCase().includes(term))
      );
    }

    this.totalContractPages = Math.ceil(filtered.length / this.pageSize);
    if (this.currentContractPage > this.totalContractPages) this.currentContractPage = this.totalContractPages || 1;

    const start = (this.currentContractPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedContracts = filtered.slice(start, end);
  }

  getAllActiveProjectsBySubs() {
    this.projectService.getAllActiveProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || res || [];
        // Filter by subsId
        this.activeProjects = allProjects.filter((p: any) => p.subs_id === this.subsId);
        this.totalActiveProjects = this.activeProjects.length;
        console.log('Total active projects for subsidiary:', this.totalActiveProjects);
      },
      error: (err) => {
        console.error('Failed to load active projects for subsidiary', err);
        this.totalActiveProjects = 0;
      }
    });
  }

  getAllCompletedProjectsBySubs() {
    this.projectService.getAllCompletedProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || res || [];
        // Filter by subsId
        this.inactiveProjects = allProjects.filter((p: any) => p.subs_id === this.subsId);
        this.totalCompletedProjects = this.inactiveProjects.length;
        console.log('Total completed projects for subsidiary:', this.totalCompletedProjects);
      },
      error: (err) => {
        console.error('Failed to load completed projects for subsidiary', err);
        this.totalCompletedProjects = 0;
      }
    });
  }

  getAllProjectStaffBySubs() {
    this.userService.getAllProjectStaff().subscribe({
      next: (res: any) => {
        const allUsers = res?.users || res || [];
        // Filter by subsId
        this.projectStaff = allUsers.filter((u: any) => u.subs_id === this.subsId);
        this.totalProjectStaff = this.projectStaff.length;
        console.log('Total project staff for subsidiary:', this.totalProjectStaff);
      },
      error: (err) => {
        console.error('Failed to load project staff for subsidiary', err);
        this.totalProjectStaff = 0;
      }
    });
  }

  getAllPermanentStaffBySubs() {
    this.userService.getAllPermanentStaff().subscribe({
      next: (res: any) => {
        const allUsers = res?.users || res || [];
        // Filter by subsId
        this.permanentStaff = allUsers.filter((u: any) => u.subs_id === this.subsId);
        this.totalPermanentStaff = this.permanentStaff.length;
        console.log('Total permanent staff for subsidiary:', this.totalPermanentStaff);
      },
      error: (err) => {
        console.error('Failed to load permanent staff for subsidiary', err);
        this.totalPermanentStaff = 0;
      }
    });
  }
  // 🔹 Ndryshimi i tab-it
  // changeSubsSubTab(tab: 'ongoing' | 'closed' | 'accepted' | 'pending') {
  //   this.activeSubsTab = tab;
  //   this.currentSubsProjectPage = 1;
  //   this.updateSubsPagination();
  // }

  // 🔹 Getter për listën aktuale
  get currentSubsList(): any[] {
    return this.activeSubsTab === 'ongoing' ? this.ongoingSubsProjects : this.closedSubsProjects;
  }

  // 🔹 Pagination + search
  // updateSubsPagination() {
  //   let list = this.currentSubsList;

  //   if (this.searchSubsTerm.trim()) {
  //     const term = this.searchSubsTerm.toLowerCase();
  //     list = list.filter(p =>
  //       p.name?.toLowerCase().includes(term) ||
  //       p.description?.toLowerCase().includes(term) ||
  //       p.manager_name?.toLowerCase().includes(term)
  //     );
  //   }

  //   this.totalSubsPages = Math.ceil(list.length / this.itemsPerPageSubs) || 1;
  //   if (this.currentSubsPage > this.totalSubsPages) this.currentSubsPage = 1;

  //   const start = (this.currentSubsPage - 1) * this.itemsPerPageSubs;
  //   const end = start + this.itemsPerPageSubs;
  //   this.paginatedSubsProjects = list.slice(start, end);
  // }

  // 🔹 Pagination buttons
  // updateSubsPagination() {
  //   let list: any[] = [];

  //   switch (this.activeSubsTab) {
  //     case 'ongoing': list = this.ongoingSubsProjects; break;
  //     case 'closed': list = this.closedSubsProjects; break;
  //     case 'accepted': list = this.acceptedSubsProjects; break;
  //     case 'pending': list = this.pendingSubsProjects; break;
  //   }

  //   if (this.searchSubsProjectTerm.trim()) {
  //     const term = this.searchSubsProjectTerm.toLowerCase();
  //     list = list.filter(p =>
  //       p.name?.toLowerCase().includes(term) ||
  //       p.description?.toLowerCase().includes(term) ||
  //       p.manager_name?.toLowerCase().includes(term)
  //     );
  //   }

  //   this.totalSubsProjectPages = Math.ceil(list.length / this.itemsPerPageSubsProject) || 1;
  //   if (this.currentSubsProjectPage > this.totalSubsProjectPages) this.currentSubsProjectPage = 1;

  //   const start = (this.currentSubsProjectPage - 1) * this.itemsPerPageSubsProject;
  //   const end = start + this.itemsPerPageSubsProject;

  //   this.paginatedSubsProjects = list.slice(start, end);
  // }

  // goToSubsPage(page: number) {
  //   if (page < 1 || page > this.totalSubsProjectPages) return;
  //   this.currentSubsProjectPage = page;
  //   this.updateSubsPagination();
  // }

  // ================= PROJECTS =================
  getProjectsFromSubs() {
    this.projectService.getProjectsBySubs(this.subsId).subscribe(res => {
      if (res.success) {
        this.projects = res.projects;

        // Separate by status
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        this.ongoingProjects = [];
        this.closedProjects = [];
        this.projects.forEach(p => {
          const end = p.end_date ? new Date(p.end_date) : null;
          if (!end || end > today) this.ongoingProjects.push(p);
          else this.closedProjects.push(p);
        });

        this.updateProjectPagination();
      } else {
        this.projects = [];
        this.ongoingProjects = [];
        this.closedProjects = [];
      }
    });
  }

  get currentProjectList(): any[] {
    switch (this.activeProjectTab) {
      case 'ongoing': return this.ongoingProjects;
      case 'closed': return this.closedProjects;
      case 'accepted': return this.acceptedProjects;
      case 'pending': return this.pendingProjects;
      default: return [];
    }
  }

  updateProjectPagination() {
    let list = this.currentProjectList;
    if (this.searchProjectTerm.trim()) {
      const term = this.searchProjectTerm.toLowerCase();
      list = list.filter(p =>
        p.name?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term)
      );
    }
    this.totalProjectPages = Math.ceil(list.length / this.itemsPerPageProject) || 1;
    const start = (this.currentProjectPage - 1) * this.itemsPerPageProject;
    this.paginatedProjects = list.slice(start, start + this.itemsPerPageProject);
  }

  changeProjectSubTab(tab: 'ongoing' | 'closed' | 'accepted' | 'pending') {
    this.activeProjectTab = tab;
    this.currentProjectPage = 1;
    this.updateProjectPagination();
  }
  fetchSubsOngoingProjects() {
    this.projectService.getAllOngoingProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];
        this.subsOngoingProjects = allProjects.filter((p: any) =>
          p.subs_id === this.subsId
        );
        this.totalSubsOngoingProjects = this.subsOngoingProjects.length;

        if (this.activeSubsTab === 'ongoing') {
          this.updateSubsPagination();
        }
      },
      error: () => {
        this.subsOngoingProjects = [];
        this.totalSubsOngoingProjects = 0;
      }
    });
  }

  fetchSubsClosedProjects() {
    this.projectService.getAllClosedProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];
        this.subsClosedProjects = allProjects.filter((p: any) =>
          p.subs_id === this.subsId
        );
        this.totalSubsClosedProjects = this.subsClosedProjects.length;

        if (this.activeSubsTab === 'closed') {
          this.updateSubsPagination();
        }
      },
      error: () => {
        this.subsClosedProjects = [];
        this.totalSubsClosedProjects = 0;
      }
    });
  }

  fetchSubsAcceptedProjects() {
    this.projectService.getAllAcceptedProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];
        this.subsAcceptedProjects = allProjects.filter((p: any) =>
          p.subs_id === this.subsId
        );
        this.totalSubsAcceptedProjects = this.subsAcceptedProjects.length;

        if (this.activeSubsTab === 'accepted') {
          this.updateSubsPagination();
        }
      },
      error: () => {
        this.subsAcceptedProjects = [];
        this.totalSubsAcceptedProjects = 0;
      }
    });
  }

  fetchSubsPendingProjects() {
    this.projectService.getAllPendingProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];
        this.subsPendingProjects = allProjects.filter((p: any) =>
          p.subs_id === this.subsId
        );
        this.totalSubsPendingProjects = this.subsPendingProjects.length;

        if (this.activeSubsTab === 'pending') {
          this.updateSubsPagination();
        }
      },
      error: () => {
        this.subsPendingProjects = [];
        this.totalSubsPendingProjects = 0;
      }
    });
  }
  get currentSubsProjectList(): any[] {
    switch (this.activeSubsTab) {
      case 'ongoing': return this.subsOngoingProjects;
      case 'closed': return this.subsClosedProjects;
      case 'accepted': return this.subsAcceptedProjects;
      case 'pending': return this.subsPendingProjects;
      default: return [];
    }
  }
  changeSubsSubTab(tab: 'ongoing' | 'closed' | 'accepted' | 'pending') {
    this.activeSubsTab = tab;
    this.currentSubsProjectPage = 1;
    this.updateSubsPagination();
  }

  goToSubsPage(page: number) {
    if (page < 1 || page > this.totalSubsProjectPages) return;
    this.currentSubsProjectPage = page;
    this.updateSubsPagination();
  }

  updateSubsPagination() {
    let list = this.currentSubsProjectList;

    // 🔍 Filter by search term
    if (this.searchSubsProjectTerm.trim()) {
      const term = this.searchSubsProjectTerm.toLowerCase();
      list = list.filter(p =>
        p.name?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.manager_name?.toLowerCase().includes(term)
      );
    }

    // 📄 Pagination
    this.totalSubsProjectPages = Math.ceil(list.length / this.itemsPerPageSubsProject) || 1;
    if (this.currentSubsProjectPage > this.totalSubsProjectPages) this.currentSubsProjectPage = 1;

    const start = (this.currentSubsProjectPage - 1) * this.itemsPerPageSubsProject;
    const end = start + this.itemsPerPageSubsProject;

    this.paginatedSubsProjects = list.slice(start, end);
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
