import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CompanyService } from '../../services/companyService/company.service';
import { FormsModule, NgForm } from '@angular/forms';
import { UserService } from '../../services/userService/users.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { ContractService } from '../../services/contractService/contract.service';
import { SubsService } from '../../services/subsService/subs.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
@Component({
  selector: 'app-company-dettail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './company-dettail.component.html',
})
export class CompanyDettailComponent implements OnInit {
  @ViewChild('userForm') userForm!: NgForm;
  companyId!: number;
  company: any = null;
  users: any[] = [];
  contracts: any[] = [];
  generalManagers: any[] = [];
  role: string = '';
  activeTab: string = 'users_admin';
  usersPerPage = 100; // sa users në një faqe
  currentUserPage = 1;
  totalUserPages = 1;
  paginatedUsers: any[] = [];
  searchUserTerm: string = '';
  totalUsers: any;
  totalProjects: any;
  totalContracts: any;
  projects: any[] = [];
  paginatedProjects: any[] = [];
  searchProjectTerm = '';
  currentProjectPage = 1;
  itemsPerPageProject = 10;
  totalProjectPages = 1
  showModal = false;
  editingUser = false;
  newUser: any = {};
  paginatedContracts: any[] = [];
  searchContractTerm = '';
  currentContractPage = 1;
  contractsPerPage = 10;
  totalContractPages = 1;
  currentUserId: any;
  activeProjectTab: 'accepted' | 'ongoing' | 'pending' | 'closed' = 'accepted';

  ongoingProjects: any[] = [];
  closedProjects: any[] = [];

  paginatedOngoingProjects: any[] = [];
  paginatedClosedProjects: any[] = [];
  employeeUsers: any[] = [];
  adminUsers: any[] = [];

  paginatedEmployeeUsers: any[] = [];
  paginatedAdminUsers: any[] = [];

  currentEmployeePage = 1;
  currentAdminPage = 1;
  // Users Project Based (employee)

  totalEmployeePages = 1;

  // Users Administrate (NOT employee)

  totalAdminPages = 1;

  // Search terms (opsionale)
  searchEmployeeTerm = '';
  searchAdminTerm = '';
  showCreateSubsModal = false;
  newSubs = {
    subs_code: '',
    subs_name: '',
    country: '',
    city: '',
    address: '',
    country_manager_id: null as number | null
  };
  countryManagers: any[] = [];
  subsList: any[] = [];
  pagedSubs: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 100;
  totalPages: number = 1;
  showEditSubsModal = false;
  editingSubs: any = {
    subs_id: null,
    subs_code: '',
    subs_name: '',
    country: '',
    city: '',
    address: '',
    country_manager_id: null
  };

  activeProjects: any[] = [];
  inactiveProjects: any[] = [];
  projectStaff: any[] = [];
  permanentStaff: any[] = [];

  totalActiveProjects = 0;
  totalCompletedProjects = 0;
  totalProjectStaff = 0;
  totalPermanentStaff = 0;
  totalOngoingProjects = 0;
  totalClosedProjects = 0;
  totalAcceptedProjects = 0;
  totalPendingProjects = 0;
  acceptedProjects: any[] = [];
  pendingProjects: any[] = [];
  constructor(
    private route: ActivatedRoute,
    private companyService: CompanyService,
    private userService: UserService,
    private projectService: ProjectService,
    private contractService: ContractService,
    private router: Router,
    private subsService: SubsService,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';

    this.companyId = +this.route.snapshot.paramMap.get('id')!;
    if (this.companyId) {
      this.loadCompany(this.companyId);
      this.getUsersFromCompany();
      this.getAllUsersFromCompany();
      this.getProjectsFromCompany();
      this.getContractsFromCompany();
      this.fetchGeneralManagers();
      this.loadCountryManagers();
      this.loadSubsByCompany();
      this.getAllActiveProjectsByCompany();
      this.getAllCompletedProjectsByCompany();
      this.getAllProjectStaffByCompany();
      this.getAllPermanentStaffByCompany();
      this.fetchOngoingProjectsByCompany();
      this.fetchClosedProjectsByCompany();
      this.fetchAcceptedProjectsByCompany();
      this.fetchPendingProjectsByCompany();
    }
  }

  loadCompany(id: number) {
    this.companyService.getCompanyById(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.company = res.company;
          console.log("this.company", this.company)
        } else {
          console.error('Company not found');
        }
      },
      error: (err) => console.error(err)
    });
  }
  // getAllUsersFromCompany() {
  //   this.userService.getAllUsersByCompanyId(this.companyId).subscribe(res => {
  //     if (res.success) {
  //       this.users = res.users;
  //       console.log("res", res)
  //       this.totalUsers = this.users.length;
  //       this.totalUserPages = Math.ceil(this.users.length / this.usersPerPage);
  //       this.updateUserPagination();
  //     } else {
  //       this.users = [];
  //     }
  //   });
  // }
  getAllUsersFromCompany() {
    this.userService.getAllUsersByCompanyId(this.companyId).subscribe(res => {
      if (res.success) {
        this.users = res.users;
        console.log("res", res);

        // vetëm users me subs_id ≠ null
        const usersWithSubs = this.users.filter(u => u.subs_id == null);

        this.totalUsers = this.users.length;
        this.totalUserPages = Math.ceil(this.totalUsers / this.usersPerPage);

        this.updateUserPagination();
      } else {
        this.users = [];
        this.totalUsers = 0;
      }
    });
  }

  getUsersFromCompany() {
    this.userService.getAllUsersByCompanyId(this.companyId).subscribe(res => {
      if (res.success) {

        this.users = res.users;
        console.log("this.users", this.users)
        // 🔥 Ndaj userat sipas rolit
        // this.employeeUsers = this.users.filter(
        //   u => u.role?.toLowerCase() === 'employee'
        // );
        // this.employeeUsers = this.users.filter(
        //   u => {
        //     const role = u.role?.toLowerCase();
        //     return role === 'employee' || role === 'manager';
        //   }
        // );
        this.employeeUsers = this.users.filter(u => {
          const role = u.role?.toLowerCase();
          return (role === 'employee' || role === 'manager'|| role === 'admmanager') && u.subs_id === null;
        });
        // this.adminUsers = this.users.filter(
        //   u => {
        //     const role = u.role?.toLowerCase();
        //     return role === 'admemployee';
        //   }
        // );

        // this.adminUsers = this.users.filter(u => {
        //   const role = u.role?.toLowerCase();
        //   return role !== 'employee' && role !== 'manager';
        // });
        this.adminUsers = this.users.filter(u => {
          const role = u.role?.toLowerCase();
          return role !== 'employee' && role !== 'manager' && u.subs_id === null;
        });

        // 📌 Pagination për secilin tab
        this.totalEmployeePages = Math.ceil(this.employeeUsers.length / this.usersPerPage);
        this.totalAdminPages = Math.ceil(this.adminUsers.length / this.usersPerPage);

        this.updateEmployeePagination();
        this.updateAdminPagination();

      } else {
        this.users = [];
        this.adminUsers = [];
        this.employeeUsers = [];
      }
    });
  }

  updateEmployeePagination() {
    const term = this.searchEmployeeTerm.toLowerCase().trim();

    const filtered = this.employeeUsers.filter(u =>
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.role?.toLowerCase().includes(term) ||
      u.manager_name?.toLowerCase().includes(term)
    );

    this.totalEmployeePages = Math.ceil(filtered.length / this.usersPerPage);
    if (this.currentEmployeePage > this.totalEmployeePages) {
      this.currentEmployeePage = 1;
    }

    const start = (this.currentEmployeePage - 1) * this.usersPerPage;
    this.paginatedEmployeeUsers = filtered.slice(start, start + this.usersPerPage);
  }

  updateAdminPagination() {
    const term = this.searchAdminTerm.toLowerCase().trim();

    const filtered = this.adminUsers.filter(u =>
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.role?.toLowerCase().includes(term) ||
      u.manager_name?.toLowerCase().includes(term)
    );

    this.totalAdminPages = Math.ceil(filtered.length / this.usersPerPage);
    if (this.currentAdminPage > this.totalAdminPages) {
      this.currentAdminPage = 1;
    }

    const start = (this.currentAdminPage - 1) * this.usersPerPage;
    this.paginatedAdminUsers = filtered.slice(start, start + this.usersPerPage);
  }

  goToEmployeePage(page: number) {
    if (page >= 1 && page <= this.totalEmployeePages) {
      this.currentEmployeePage = page;
      this.updateEmployeePagination();
    }
  }

  goToAdminPage(page: number) {
    if (page >= 1 && page <= this.totalAdminPages) {
      this.currentAdminPage = page;
      this.updateAdminPagination();
    }
  }
  // getProjectsFromCompany() {
  //   this.projectService.getProjectsByCompany(this.companyId).subscribe(res => {
  //     if (res.success) {
  //       this.projects = res.projects;
  //       console.log("res", res)
  //       this.totalProjects = this.projects.length;
  //       this.totalProjectPages = Math.ceil(this.projects.length / this.itemsPerPageProject);
  //       this.updateProjectPagination();
  //     } else {
  //       this.users = [];
  //     }
  //   });
  // }
  // getProjectsFromCompany() {
  //   this.projectService.getProjectsByCompany(this.companyId).subscribe(res => {
  //     if (res.success) {
  //       this.projects = res.projects;

  //       // Normalizo sot
  //       const today = new Date();
  //       today.setHours(0, 0, 0, 0);

  //       this.ongoingProjects = [];
  //       this.closedProjects = [];

  //       this.projects.forEach(p => {
  //         let end = p.end_date ? new Date(p.end_date) : null;

  //         if (end) {
  //           end.setHours(0, 0, 0, 0);
  //         }

  //         if (!end) {
  //           // Pa end_date = ongoing
  //           this.ongoingProjects.push(p);
  //         } else if (end <= today) {
  //           // Të mbyllura
  //           this.closedProjects.push(p);
  //         } else {
  //           // Vazhdon akoma
  //           this.ongoingProjects.push(p);
  //         }
  //       });

  //       this.updateProjectPagination();
  //     } else {
  //       this.projects = [];
  //       this.ongoingProjects = [];
  //       this.closedProjects = [];
  //     }
  //   });
  // }

  getProjectsFromCompany() {
    this.projectService.getProjectsByCompany(this.companyId).subscribe(res => {
      if (res.success) {

        // vetëm projektet pa subsidiary
        this.projects = res.projects.filter((p: any) => p.subs_id === null);


        // Normalizo sot
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        this.ongoingProjects = [];
        this.closedProjects = [];

        this.projects.forEach(p => {
          let end = p.end_date ? new Date(p.end_date) : null;

          if (end) {
            end.setHours(0, 0, 0, 0);
          }

          if (!end) {
            // Pa end_date = ongoing
            this.ongoingProjects.push(p);
          } else if (end <= today) {
            // Të mbyllura
            this.closedProjects.push(p);
          } else {
            // Vazhdon akoma
            this.ongoingProjects.push(p);
          }
        });

        this.updateProjectPagination();

      } else {
        this.projects = [];
        this.ongoingProjects = [];
        this.closedProjects = [];
      }
    });
  }


  getContractsFromCompany() {
    this.contractService.getContractsByCompanyId(this.companyId).subscribe(res => {
      if (res.success) {
        this.contracts = res.contracts;
        console.log("contracts", res)
        this.totalContracts = this.contracts.length;
        // this.totalContracts = Math.ceil(this.contracts.length / this.contractsPerPage);
        this.updateContractPagination();
      } else {
        this.users = [];
      }
    });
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
  get filteredUsersp() {
    const term = this.searchUserTerm.toLowerCase();
    return this.users.filter(u =>
      u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
    );
  }

  openAddUserModal() {
    this.editingUser = false;
    this.newUser = {};
    this.showModal = true;
  }
  closeModal() {
    this.showModal = false;
  }

  saveUser() {
    if (!this.userForm) return; // Siguro që userForm ekziston

    // Kontrollo validitetin e form
    if (this.userForm.invalid) {
      Object.values(this.userForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return; // Ndal dërgimin nëse form nuk është valid
    }

    // Nëse jemi në editim dhe ka password të ri, siguro që confirmPassword përputhet
    if (this.editingUser && this.newUser.newPassword) {
      if (this.newUser.newPassword !== this.newUser.confirmPassword) {
        alert('New Password dhe Confirm Password nuk përputhen!');
        return;
      }
    }

    // Përgatit objektin që do i dërgohet backend
    const payload = { ...this.newUser };
    payload.company_id = this.companyId;
    console.log("new user payload", payload)
    // Dërgo password vetëm nëse ka ndryshime
    if (this.editingUser) {
      payload.password = this.newUser.newPassword && this.newUser.newPassword.trim() !== ''
        ? this.newUser.newPassword
        : undefined; // nuk e dërgon password nëse bosh
    }

    // Fshi confirmPassword, nuk na duhet në backend
    delete payload.confirmPassword;
    delete payload.newPassword; // opsionale, pasi po e përdorëm vetëm për validim

    // Zgjidh request sipas gjendjes (edit / create)
    const request = this.editingUser
      ? this.userService.updateUser(this.newUser.user_id, payload)
      : this.userService.addUser(payload);

    request.subscribe({
      next: () => {
        this.getUsersFromCompany();
        this.getAllUsersFromCompany();
        this.showModal = false;
      },
      error: (err) => {
        console.error("Backend error:", err);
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
      msg = 'An error occurred while saving the user.';
    }

    return msg.trim();
  }
  fetchGeneralManagers() {
    this.userService.getAllGeneralManagersByCompanyId(this.companyId).subscribe({
      next: (res) => {
        console.log("res managers", res)
        this.generalManagers = res.generalManagers;
      },
      error: (err) => console.error("Error loading managers:", err)
    });
  }

  async openUpdateUserModal(user: any) {
    this.editingUser = true;

    // merr të dhënat e plota nga backend
    const res: any = await this.userService.getUserById(user.user_id).toPromise();

    if (res.success) {
      this.newUser = {
        ...res.user
      };
      console.log(" this.newUser on update", this.newUser);
      this.showModal = true;
    } else {
      console.error("Failed to fetch employee details");
    }
  }
  terminateUser(userId: number) {
    if (!confirm('Are you sure you want to terminate this employee?')) return;

    this.userService.terminateUser(userId, this.currentUserId).subscribe({
      next: (res) => {
        console.log('Employee terminated', res);
        this.getUsersFromCompany(); // rifresko listën
      },
      error: (err) => console.error(err)
    });
  }
  deleteUser(userId: number) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    this.userService.deleteUser(userId).subscribe({
      next: (res) => {
        console.log('Employee deleted', res);
        this.getUsersFromCompany(); // rifresko listën
      },
      error: (err) => console.error(err)
    });
  }
  viewUserDetails(userId: number) {
    console.log("userId", userId)
    this.router.navigate(['/dashboard/users', userId]);
  }

  // updateProjectPagination() {
  //   let filtered = this.projects;

  //   if (this.searchProjectTerm.trim() !== '') {
  //     const term = this.searchProjectTerm.toLowerCase();
  //     filtered = this.projects.filter(p =>
  //       p.name?.toLowerCase().includes(term) ||
  //       p.description?.toLowerCase().includes(term) ||
  //       p.manager_name?.toLowerCase().includes(term)
  //     );
  //   }

  //   this.totalProjectPages = Math.ceil(filtered.length / this.itemsPerPageProject);

  //   const start = (this.currentProjectPage - 1) * this.itemsPerPageProject;
  //   const end = start + this.itemsPerPageProject;

  //   this.paginatedProjects = filtered.slice(start, end);
  // }

  // updateProjectPagination() {
  //   // === ONGOING ===
  //   let ongoingList = this.ongoingProjects;
  //   if (this.searchProjectTerm.trim() !== '') {
  //     const term = this.searchProjectTerm.toLowerCase();
  //     ongoingList = ongoingList.filter(p =>
  //       p.name?.toLowerCase().includes(term) ||
  //       p.description?.toLowerCase().includes(term) ||
  //       p.manager_name?.toLowerCase().includes(term)
  //     );
  //   }
  //   this.totalProjectPages = Math.ceil(ongoingList.length / this.itemsPerPageProject);
  //   const startO = (this.currentProjectPage - 1) * this.itemsPerPageProject;
  //   const endO = startO + this.itemsPerPageProject;
  //   this.paginatedOngoingProjects = ongoingList.slice(startO, endO);

  //   // === CLOSED ===
  //   let closedList = this.closedProjects;
  //   if (this.searchProjectTerm.trim() !== '') {
  //     const term = this.searchProjectTerm.toLowerCase();
  //     closedList = closedList.filter(p =>
  //       p.name?.toLowerCase().includes(term) ||
  //       p.description?.toLowerCase().includes(term) ||
  //       p.manager_name?.toLowerCase().includes(term)
  //     );
  //   }
  //   const startC = (this.currentProjectPage - 1) * this.itemsPerPageProject;
  //   const endC = startC + this.itemsPerPageProject;
  //   this.paginatedClosedProjects = closedList.slice(startC, endC);
  // }

  updateProjectPagination() {
    let list = this.currentProjectList;

    // 🔍 Search
    if (this.searchProjectTerm.trim()) {
      const term = this.searchProjectTerm.toLowerCase();
      list = list.filter(p =>
        p.name?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.manager_name?.toLowerCase().includes(term)
      );
    }

    // 📄 Pagination
    this.totalProjectPages = Math.ceil(list.length / this.itemsPerPageProject) || 1;

    if (this.currentProjectPage > this.totalProjectPages) {
      this.currentProjectPage = 1;
    }

    const start = (this.currentProjectPage - 1) * this.itemsPerPageProject;
    const end = start + this.itemsPerPageProject;

    this.paginatedProjects = list.slice(start, end);
  }

  // changeProjectSubTab(tab: string) {
  //   this.activeProjectTab = tab;
  //   this.currentProjectPage = 1;
  //   this.updateProjectPagination();
  // }
  changeProjectSubTab(tab: 'ongoing' | 'closed' | 'accepted' | 'pending') {
    this.activeProjectTab = tab;
    this.currentProjectPage = 1;

    // vetëm rifresko, pa filtruar para kohe
    this.updateProjectPagination();
  }
  goToProjectPage(page: number) {
    if (page < 1 || page > this.totalProjectPages) return;
    this.currentProjectPage = page;
    this.updateProjectPagination();
  }

  updateContractPagination() {
    let filtered = this.contracts.filter(c =>
      c.name?.toLowerCase().includes(this.searchContractTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(this.searchContractTerm.toLowerCase())
    );

    this.totalContractPages = Math.ceil(filtered.length / this.contractsPerPage);
    let start = (this.currentContractPage - 1) * this.contractsPerPage;
    this.paginatedContracts = filtered.slice(start, start + this.contractsPerPage);
  }

  goToContractPage(page: number) {
    if (page < 1 || page > this.totalContractPages) return;
    this.currentContractPage = page;
    this.updateContractPagination();
  }
  viewProject(projectId: number) {
    this.router.navigate(['/dashboard/projects', projectId]);
  }
  viewContract(contractId: number) {
    this.router.navigate(['/dashboard/contracts', contractId]);
  }

  openCreateSubsModal(): void {
    this.resetSubsForm();
    console.log("in openCreateSubsModal")
    this.showCreateSubsModal = true;
  }
  resetSubsForm(): void {
    this.newSubs = {
      subs_code: '',
      subs_name: '',
      country: '',
      city: '',
      address: '',
      country_manager_id: null
    };
  }

  // loadCountryManagers(): void {
  //   this.userService.getAllUsers().subscribe({
  //     next: (res: any) => {
  //       console.log("res countrymanager", res)
  //       this.countryManagers = res.users.filter(
  //         (u: any) => u.role?.toLowerCase() === 'countrymanager'
  //       );
  //     },
  //     error: () => {
  //       console.error('Failed to load country managers');
  //     }
  //   });
  // }
  // loadCountryManagers(): void {
  //   this.userService.getAllUsers().subscribe({
  //     next: (res: any) => {
  //       this.countryManagers = res.users.filter(
  //         (u: any) =>
  //           u.role?.toLowerCase() === 'countrymanager' &&
  //           u.company_id === this.companyId
  //       );
  //     },
  //     error: () => {
  //       console.error('Failed to load country managers');
  //     }
  //   });
  // }

  loadCountryManagers(): void {
    this.userService.getAllCountryManagersByCompanyId(this.companyId).subscribe({
      next: (res: any) => {
        console.log("countryManagers", res)
        this.countryManagers = res.countryManagers;
      },
      error: () => {
        console.error('Failed to load country managers');
      }
    });
  }
  createSubs(): void {
    const payload = {
      company_id: this.companyId,
      subs_code: this.newSubs.subs_code,
      subs_name: this.newSubs.subs_name,
      country: this.newSubs.country,
      city: this.newSubs.city,
      address: this.newSubs.address,
      country_manager_id: this.newSubs.country_manager_id || null
    };

    console.log("subs payload", payload);

    this.subsService.addSubs(payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showCreateSubsModal = false;
          this.loadSubsByCompany(); // rifreskon listën
        } else {
          // Nëse backend dërgon sukses=false dhe mesazh
          alert(res.message || 'Failed to create subsidiary');
        }
      },
      error: (err) => {
        // Përdorim funksion të ngjashëm me extractBackendErrors
        let msg = '';

        if (err.error?.message) {
          msg += err.error.message + '\n';
        }

        if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
          for (const key in err.error.errors) {
            msg += err.error.errors[key] + '\n';
          }
        }

        if (Array.isArray(err.error?.errors)) {
          err.error.errors.forEach((e: any) => msg += e + '\n');
        }

        if (typeof err.error === 'string') {
          msg += err.error + '\n';
        }

        if (!msg.trim()) {
          msg = 'An error occurred while creating the subsidiary.';
        }

        alert(msg.trim());
      }
    });
  }


  loadSubsByCompany(): void {
    this.subsService.getSubsByCompanyId(this.companyId).subscribe(res => {
      if (res.success) {
        this.subsList = res.subs;
        console.log("this.subsList", this.subsList)
        // Rivendos currentPage nëse është jashtë gamës
        if (this.currentPage > Math.ceil(this.subsList.length / this.pageSize)) {
          this.currentPage = Math.ceil(this.subsList.length / this.pageSize) || 1;
        }
        this.updatePagination();
      } else {
        this.subsList = [];
        this.pagedSubs = [];
        this.currentPage = 1;
        this.totalPages = 1;
        console.warn(res.message);
      }
    });
  }

  updatePagination(): void {
    // Filter by search
    let filtered = this.subsList;
    if (this.searchText) {
      const text = this.searchText.toLowerCase();
      filtered = this.subsList.filter(s =>
        s.subs_name.toLowerCase().includes(text) ||
        s.subs_code.toLowerCase().includes(text) ||
        (s.city && s.city.toLowerCase().includes(text)) ||
        (s.address && s.address.toLowerCase().includes(text))
      );
    }

    // Pagination
    this.totalPages = Math.ceil(filtered.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedSubs = filtered.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }
  openEditSubsModal(sub: any): void {
    this.editingSubs = { ...sub }; // clone object
    this.showEditSubsModal = true;

    if (!this.countryManagers.length) {
      this.loadCountryManagers();
    }
  }
  updateSubs(): void {
    const payload = {
      subs_code: this.editingSubs.subs_code,
      subs_name: this.editingSubs.subs_name,
      country: this.editingSubs.country,
      city: this.editingSubs.city,
      address: this.editingSubs.address,
      country_manager_id: this.editingSubs.country_manager_id
    };

    this.subsService.updateSubs(this.editingSubs.subs_id, payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showEditSubsModal = false;
          this.loadSubsByCompany(); // rifreskon listën
        } else {
          // Nëse backend dërgon sukses=false dhe mesazh
          alert(res.message || 'Failed to update subsidiary');
        }
      },
      error: (err) => {
        let msg = '';

        if (err.error?.message) {
          msg += err.error.message + '\n';
        }

        if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
          for (const key in err.error.errors) {
            msg += err.error.errors[key] + '\n';
          }
        }

        if (Array.isArray(err.error?.errors)) {
          err.error.errors.forEach((e: any) => msg += e + '\n');
        }

        if (typeof err.error === 'string') {
          msg += err.error + '\n';
        }

        if (!msg.trim()) {
          msg = 'An error occurred while updating the subsidiary.';
        }

        alert(msg.trim());
      }
    });
  }

  deleteSubsidiary(subs_id: number): void {
    if (!confirm('Are you sure to delete this subsidiary?')) return;

    this.subsService.deleteSubs(subs_id).subscribe({
      next: (res: any) => {
        if (res && res.success) {
          // 1️⃣ Hiq manualisht elementin nga lista
          this.subsList = this.subsList.filter(s => s.subs_id !== subs_id);

          // 2️⃣ Rivendos currentPage nëse është jashtë gamës
          this.totalPages = Math.ceil(this.subsList.length / this.pageSize);
          if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages || 1;
          }

          // 3️⃣ Rifresko pagedSubs
          this.updatePagination();
        } else {
          console.error('Delete failed on server response');
        }
      },
      error: (err) => {
        console.error('Failed to delete subsidiary', err);
      }
    });
  }

  getAllActiveProjectsByCompany() {
    this.projectService.getAllActiveProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || res || [];
        // Filter by companyId
        this.activeProjects = allProjects.filter((p: any) =>
          p.company_id === this.companyId && (p.subs_id === null || p.subs_id === undefined)
        );
        this.totalActiveProjects = this.activeProjects.length;
        console.log('Total active projects:', this.activeProjects);
      },
      error: (err) => {
        console.error('Failed to load active projects', err);
        this.totalActiveProjects = 0;
      }
    });
  }
  getAllCompletedProjectsByCompany() {
    this.projectService.getAllCompletedProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || res || [];
        // Filter by companyId
        this.inactiveProjects = allProjects.filter((p: any) =>
          p.company_id === this.companyId && (p.subs_id === null || p.subs_id === undefined)
        );
        this.totalCompletedProjects = this.inactiveProjects.length;
        console.log('Total inactive projects:', this.totalCompletedProjects);
      },
      error: (err) => {
        console.error('Failed to load inactive projects', err);
        this.totalCompletedProjects = 0;
      }
    });
  }
  getAllProjectStaffByCompany() {
    this.userService.getAllProjectStaff().subscribe({
      next: (res: any) => {
        const allUsers = res?.users || res || [];
        // Filter by companyId
        this.projectStaff = allUsers.filter((u: any) =>
          u.company_id === this.companyId
        );
        this.totalProjectStaff = this.projectStaff.length;
        console.log('Total project staff:', this.totalProjectStaff);
      },
      error: (err) => {
        console.error('Failed to load project staff', err);
        this.totalProjectStaff = 0;
      }
    });
  }

  getAllPermanentStaffByCompany() {
    this.userService.getAllPermanentStaff().subscribe({
      next: (res: any) => {
        const allUsers = res?.users || res || [];
        // Filter by companyId
        this.permanentStaff = allUsers.filter((u: any) =>
          u.company_id === this.companyId
        );
        this.totalPermanentStaff = this.permanentStaff.length;
        console.log('Total permanent staff:', this.totalPermanentStaff);
      },
      error: (err) => {
        console.error('Failed to load permanent staff', err);
        this.totalPermanentStaff = 0;
      }
    });
  }

  fetchOngoingProjectsByCompany() {
    this.projectService.getAllOngoingProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];

        this.ongoingProjects = allProjects.filter((p: any) =>
          p.company_id === this.companyId &&
          (p.subs_id === null || p.subs_id === undefined)
        );

        this.totalOngoingProjects = this.ongoingProjects.length;

        // 🔥 KJO ËSHTË KRITIKE
        if (this.activeProjectTab === 'ongoing') {
          this.updateProjectPagination();
        }
      },
      error: () => {
        this.ongoingProjects = [];
        this.totalOngoingProjects = 0;
      }
    });
  }

  fetchClosedProjectsByCompany() {
    this.projectService.getAllClosedProjects().subscribe(res => {
      this.closedProjects = (res?.projects || []).filter((p: any) =>
        p.company_id === this.companyId && !p.subs_id
      );

      this.totalClosedProjects = this.closedProjects.length;

      if (this.activeProjectTab === 'closed') {
        this.updateProjectPagination();
      }
    });
  }

  fetchAcceptedProjectsByCompany() {
    this.projectService.getAllAcceptedProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];

        this.acceptedProjects = allProjects.filter((p: any) =>
          p.company_id === this.companyId &&
          (p.subs_id === null || p.subs_id === undefined)
        );

        this.totalAcceptedProjects = this.acceptedProjects.length;
      },
      error: (err) => {
        console.error('Failed to load accepted projects', err);
        this.totalAcceptedProjects = 0;
      }
    });
  }
  fetchPendingProjectsByCompany() {
    this.projectService.getAllPendingProjects().subscribe({
      next: (res: any) => {
        const allProjects = res?.projects || [];

        this.pendingProjects = allProjects.filter((p: any) =>
          p.company_id === this.companyId &&
          (p.subs_id === null || p.subs_id === undefined)
        );

        this.totalPendingProjects = this.pendingProjects.length;
      },
      error: (err) => {
        console.error('Failed to load pending projects', err);
        this.totalPendingProjects = 0;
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

  isOverdue(contract: any): boolean {
    // Kontrollo nëse ka vlerë truthy
    return !!contract?.has_overdue;
  }
  goBack() {
    this.router.navigate(['/dashboard/company']);
  }

  goForward() {
    window.history.forward();
  }
}

