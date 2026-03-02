import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../services/userService/users.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/authService/auth.service';
import { FormsModule, NgForm } from '@angular/forms';
import { ProjectService } from '../../services/projectService/projects.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompanyService } from '../../services/companyService/company.service';
import { DepartmentService } from '../../services/departmentService/department.service';
import { SubsService } from '../../services/subsService/subs.service';
import { Location } from '@angular/common';
import { ProcessService } from '../../services/processService/process.service';
@Component({
  selector: 'app-myprofile',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './myprofile.component.html',
})
export class MyProfileComponent implements OnInit {
  @ViewChild('userForm') userForm!: NgForm; // 🔹 Kjo lidhet me template reference

  users: any[] = [];
  loading = false;
  errorMsg = '';
  role: string = '';
  userRole: string = '';
  showModal = false;
  showModalCOO_CFO = false;
  editingUser: boolean = false; // për të dalluar Add vs Update
  newUser: any = {}; // objekt i përdorur për modal
  currentUserId: any;
  currentUserDepartmentId: any;
  currentUserCompanyId: any;
  currentUserRole: string = ''; // roli i përdoruesit aktual
  searchText: string = ''; // për filter
  currentPage: number = 1;
  pageSize: number = 100; // sa rreshta për faqe
  totalPages: number = 1;
  paginatedUsers: any[] = [];
  currentUser: any;
  projects: any[] = [];
  companies: any[] = [];
  departments: any[] = [];
  generalManagers: any[] = [];
  managers: any[] = [];
  departmentId: any;
  cfo: any;
  coo: any;
  selectedOrg: any = null;
  subsidiaries: any[] = [];
  cdr: any;
  countryManagers: any[] = [];
  filteredProjects: any[] = [];
  currentUserSubsId: any;
  activeProcessTab: string = 'controller';
  controlledProcesses: any[] = [];
  responsibleProcesses: any[] = [];

  paginatedProcesses: any[] = [];
  currentProcessPage: number = 1;
  totalProcessPages: number = 1;
  searchProcessTerm: string = '';
  showSalaryDetails: boolean = false;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private projectService: ProjectService,
    private companyService: CompanyService,
    private departmentService: DepartmentService,
    private subsService: SubsService,
    private processService: ProcessService,
    private location: Location,
    private router: Router
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    // this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.userRole = (user.role || '').toLowerCase();
    console.log("this.role ", this.role)
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    this.currentUserDepartmentId = user?.department_id || '';
    this.currentUserCompanyId = user?.company_id || '';
    this.currentUserSubsId = user?.subs_id || '';
    // this.newUser.createFor = null;
    if (this.role === 'administrator' || this.role === 'hr' || this.role === 'hrmanagement' || this.role === 'coo') {
      this.fetchUsers(); // vetëm admin & HR shohin users
      this.fetchProjects();

    }
    if (this.role === 'manager' || this.role === 'admmanager') {
      this.fetchUsersByManager(); // vetëm admin & HR shohin users
    }
    if (this.role === 'cfo' || this.role === 'generalmanager') {
      this.fetchUsersByManager(); // vetëm admin & HR shohin users
    }
    if (this.role === 'generalmanager') {
      this.fetchUsersByCompany(this.currentUserCompanyId); // vetëm admin & HR shohin users
    }
    if (this.role === 'countrymanager') {
      console.log("this.currentUserSubsId", this.currentUserSubsId)
      this.fetchUsersBySubs(this.currentUserSubsId); // vetëm admin & HR shohin users
    }
    this.loadCurrentUser();
    this.loadCompanies();
    this.loadDepartments();
    this.loadSubs();
    // this.loadProcesses();
  }


  // ===========================================================
  // 🔹 FETCH USERS
  // ===========================================================
  fetchUsers() {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        this.users = res?.users || [];
        console.log("this.users", this.users)
        this.updatePagination();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load employee';
        this.loading = false;
      }
    });
  }

  fetchProjects() {
    this.projectService.getAllProjects().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projects = res.projects;
        } else {
          console.error('Failed to fetch projects:', res.message);
        }
      },
      error: (err) => console.error('Error fetching projects:', err)
    });
  }
  // ===========================================================
  // 🔹 FETCH USERS
  // ===========================================================
  fetchUsersByManager() {
    this.loading = true;
    this.userService.getUsersByManager(this.currentUserId).subscribe({
      next: (response) => {
        if (response.success) {
          this.users = response.users;
          console.log("this.users", this.users)
          this.updatePagination();
        }
      },
      error: (err) => console.error('Error fetching employee by manager:', err)
    });

  }

  openAddUserModal() {
    this.editingUser = false;
    this.newUser = {}; // fushat bosh
    this.showModal = true;
  }

  async openUpdateUserModal(user: any) {
    this.editingUser = true;

    try {
      const res: any = await this.userService.getUserById(user.user_id).toPromise();
      if (!res.success) return;

      const u = res.user;

      // Thjesht inicializo objektin
      this.newUser = {
        user_id: u.user_id,
        iduser: u.iduser,
        name: u.name,
        email: u.email,
        tax_registration: u.tax_registration,
        role: null,           // vendoset më poshtë !
        project_id: u.project_id || null,
        project_name: u.project_name || null,
        country_manager_id: u.manager_id || null,
        general_manager_id: u.manager_id || null,
        company_id: u.company_id || null,
        subs_id: u.subs_id || null,
        salary_type: u.salary_type || null,
        salary: u.salary || null,
        currency: u.currency || null,
        diet: u.diet || null,
        benefits: u.benefits || null,
        department_id: u.department_id || null,
        createFor: null,      // vendoset më poshtë
        newPassword: "",
        confirmPassword: ""
      };
      console.log("this.newUser", this.newUser)
      this.fetchGeneralManagers(u.company_id);
      this.fetchManagers(u.company_id);
      this.fetchCountryManagers(u.subs_id);

      // 1️⃣ VENDOS createFor PARE
      if (u.department_id) {
        this.newUser.createFor = "department";
      }
      else if (u.company_id) {
        this.newUser.createFor = "company";
        this.filterProjectsForCompany(u.company_id);
      }
      else if (u.subs_id) {
        this.newUser.createFor = "company";
        this.filterProjectsForSubs(u.subs_id);
        this.fetchGeneralManagers(u.company_id);
      }
      else {
        this.newUser.createFor = null;
      }
      this.showModal = true;
      // 2️⃣ Pas *ngIf është renderuar → vendos role dhe selectedOrg
      setTimeout(() => {
        this.newUser.role = u.role;
        this.setSelectedOrgForUpdate();
        this.cdr.detectChanges(); // siguron që Angular e rifreskon view
      }, 0);

    } catch (error) {
      console.error("Error:", error);
    }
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
    // 🟢 1. Pastro fushat sipas CreateFor
    if (this.newUser.createFor === 'department') {
      this.newUser.company_id = null;
      this.newUser.subs_id = null;
    }

    if (this.newUser.createFor === 'company') {
      this.newUser.department_id = null;
    }

    // 🟢 2. Logjika ekzistuese për department
    if (this.newUser.department_id) {
      this.newUser.company_id = null;

      if (this.cfo && this.cfo.length > 0) {
        this.newUser.general_manager_id = this.cfo[0].user_id;
      } else if (this.coo && this.coo.length > 0) {
        this.newUser.general_manager_id = this.coo[0].user_id;
      } else {
        this.newUser.general_manager_id = null;
      }
    }

    // 🟢 3. Subsidiary → vetëm Country Manager
    if (this.newUser.createFor === 'company' && this.newUser.subs_id) {
      if (this.newUser.role?.toLowerCase() !== 'countrymanager') {
        this.newUser.general_manager_id = null;
      }
    }

    // Përgatit objektin që do i dërgohet backend
    const payload = { ...this.newUser };
    console.log("this.newUser.company_id", this.newUser.company_id)
    console.log("payload", payload)
    // Dërgo password vetëm nëse ka ndryshime
    if (this.editingUser) {
      payload.password = this.newUser.newPassword && this.newUser.newPassword.trim() !== ''
        ? this.newUser.newPassword
        : undefined; // nuk e dërgon password nëse bosh
    }

    // Fshi confirmPassword, nuk na duhet në backend
    delete payload.confirmPassword;
    delete payload.newPassword; // opsionale, pasi po e përdorëm vetëm për validim
    console.log("payload", payload)
    // Zgjidh request sipas gjendjes (edit / create)
    const request = this.editingUser
      ? this.userService.updateUser(this.newUser.user_id, payload)
      : this.userService.addUser(payload);

    request.subscribe({
      next: () => {
        this.fetchUsers();
        this.showModal = false;
      },
      error: (err) => {
        console.error("Backend error:", err);
        alert(this.extractBackendErrors(err));
      }
    });
  }


  /**
   * Merr të gjitha mesazhet nga backend dhe i kthen si string
   * Mund të përdoret nga çdo metodë brenda kësaj klase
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
      msg = 'An error occurred while saving the user.';
    }

    return msg.trim();
  }


  viewUserDetails(userId: number) {
    console.log("userId", userId)
    this.router.navigate(['/dashboard/users', userId]);
  }
  // ===========================================================
  // 🔹 DELETE USER
  // ===========================================================
  deleteUser(userId: number) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    this.userService.deleteUser(userId).subscribe({
      next: (res) => {
        console.log('employee deleted', res);
        this.fetchUsers(); // rifresko listën
      },
      error: (err) => console.error(err)
    });
  }
  terminateUser(userId: number) {
    if (!confirm('Are you sure you want to terminate this employee?')) return;

    this.userService.terminateUser(userId, this.currentUserId).subscribe({
      next: (res) => {
        console.log('employee terminated', res);
        this.fetchUsers();
      },
      error: (err) => console.error(err)
    });
  }
  updatePagination() {
    let filteredUsers = this.users;

    // 🔹 Filtrimi sipas searchText
    if (this.searchText) {
      const search = this.searchText.toLowerCase();
      filteredUsers = this.users.filter(u =>
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.role.toLowerCase().includes(search)
      );
    }

    // 🔹 Kalkulo totalPages
    this.totalPages = Math.ceil(filteredUsers.length / this.pageSize);

    // 🔹 Shfaq vetëm faqen aktuale
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedUsers = filteredUsers.slice(start, end);
  }

  // Navigimi midis faqeve
  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // loadCurrentUser() {
  //   this.userService.getUserById(this.currentUserId).subscribe({
  //     next: (res) => {
  //       this.currentUser = res.user;
  //       console.log("res", res)
  //       // this.role = res.role;
  //     },
  //     error: (err) => {
  //       console.error('Failed to load current employee:', err);
  //       this.errorMsg = 'Could not load employee details';
  //     }
  //   });
  // }
  loadCurrentUser() {
    this.userService.getUserById(this.currentUserId).subscribe({
      next: (res) => {
        this.currentUser = res.user;
        console.log('res', res);
      },
      error: (err) => {
        if (err.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error('Failed to load current employee:', err);
          this.errorMsg = 'Could not load employee details';
        }
      }
    });
  }


  exportUsersExcel(): void {
    const wsData: any[] = [
      ['All Employees'],
      [],
      [
        'ID',
        'Name',
        'Email',
        'Role',
        'Project',
        'Manager',
        'Company',
        'Department',
        'Salary',
        'Salary Type',
        'Currency',
        'Diet',
        'Benefits',
        'Created At',
        'Terminated At'
      ]
    ];

    this.users.forEach(user => {
      wsData.push([
        user.iduser || '',
        user.name || '',
        user.email || '',
        user.role || '',
        user.project_name || '',
        user.manager_name || '',
        user.company_name || '',
        user.department_name || '',
        user.salary || '',
        user.salary_type || '',
        user.currency || '',
        user.diet || '',
        user.benefits || '',
        user.created_at
          ? new Date(user.created_at).toLocaleDateString('en-GB')
          : '',
        user.terminated_at
          ? new Date(user.terminated_at).toLocaleDateString('en-GB')
          : ''
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream'
    });

    const filename = `Employees_List_${new Date().toLocaleDateString('en-GB')}.xlsx`;
    saveAs(blob, filename);
  }


  exportUsersPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('All Employees', 14, 15);

    const body = this.users.map(user => [
      user.iduser || '',
      user.name || '',
      user.email || '',
      user.role || '',
      user.project_name || '',
      user.manager_name || '',
      user.company_name || '',
      user.department_name || '',
      user.salary || '',
      user.salary_type || '',
      user.currency || '',
      user.diet || '',
      user.benefits || '',
      user.created_at
        ? new Date(user.created_at).toLocaleDateString('en-GB')
        : '',
      user.terminated_at
        ? new Date(user.terminated_at).toLocaleDateString('en-GB')
        : ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'ID',
        'Name',
        'Email',
        'Role',
        'Project',
        'Manager',
        'Company',
        'Department',
        'Salary',
        'Salary Type',
        'Currency',
        'Diet',
        'Benefits',
        'Created At',
        'Terminated At'
      ]],
      body: body,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [100, 149, 237] }
    });

    doc.save(`Employees_List_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }

  loadCompanies() {
    this.loading = true;

    this.companyService.getAllCompanies().subscribe({
      next: res => {
        this.companies = res?.companies || res;
        this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load companies';
        this.loading = false;
      }
    });
  }

  onCompanyChange(companyId: any) {
    this.newUser.general_manager_id = null;
    this.newUser.role = null;
    this.newUser.department_id = null;
    if (!companyId) {
      this.generalManagers = [];
      return;
    }

    this.fetchGeneralManagers(companyId);
    this.fetchManagers(companyId);
  }
  fetchGeneralManagers(companyId: any) {
    this.userService.getAllGeneralManagersByCompanyId(companyId).subscribe({
      next: (res) => {
        console.log("res Gmanagers", res);
        this.generalManagers = res.generalManagers || [];
      },
      error: (err) => console.error("Error loading managers:", err)
    });
  }
  fetchManagers(companyId: any) {
    this.userService.getAllManagersByCompanyId(companyId).subscribe({
      next: (res) => {
        console.log("res managers", res);
        this.managers = res.managers || [];
      },
      error: (err) => console.error("Error loading managers:", err)
    });
  }
  // ============================
  // Load Departments
  // ============================
  loadDepartments() {
    this.loading = true;
    this.departmentService.getAllDepartments().subscribe({
      next: res => {
        this.departments = res?.departments || res;
        this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load departments';
        this.loading = false;
      }
    });
  }
  onDepartmentChanged(departmentId: any) {
    this.newUser.role = null;
    this.departmentId = departmentId;
    this.loadDepartmentRoles();
  }
  loadDepartmentRoles() {

    // Merr CFO
    this.userService.getCFOByDepartmentId(this.departmentId).subscribe({
      next: (res) => {
        console.log("res getCFOByDepartmentId", res)
        this.cfo = res?.CFOs || null;
      },
      error: () => {
        this.cfo = null;
      }
    });

    // Merr COO
    this.userService.getCOOByDepartmentId(this.departmentId).subscribe({
      next: (res) => {
        console.log("res getCOOByDepartmentId", res)
        this.coo = res?.COOs || null;
      },
      error: () => {
        this.coo = null;
      }
    });
  }

  openAddUserModalCOO_CFO() {
    this.showModalCOO_CFO = true;
    this.newUser = {}; // reset
  }

  // Mbyll modal
  closeModalCOO_CFO() {
    this.showModalCOO_CFO = false;
  }

  saveUserCOO_CFO() {
    if (!this.newUser.iduser || !this.newUser.name || !this.newUser.email || (!this.editingUser && !this.newUser.password)) {
      alert("All fields are required!");
      return;
    }

    // Vendos automatikisht fushat për CFO/COO
    this.newUser.createFor = 'department';
    this.newUser.department_id = this.currentUser.department_id; // department i loguar
    this.newUser.general_manager_id = this.currentUser.user_id;

    // Vendos role sipas llojit të user-it që po logon
    if (this.currentUser.role === 'coo') {
      // COO merr role nga dropdown (AdmEmployee ose HR)
      if (!this.newUser.role) {
        alert("Role is required for COO!");
        return;
      }
    } else if (this.currentUser.role === 'cfo') {
      // CFO → gjithmonë AdmEmployee
      this.newUser.role = 'AdmEmployee';
    }

    // Kontrolli i confirmPassword nëse është edit
    if (this.editingUser && this.newUser.newPassword) {
      if (this.newUser.newPassword !== this.newUser.confirmPassword) {
        alert('New Password dhe Confirm Password nuk përputhen!');
        return;
      }
    }

    // Përgatit payload për backend
    const payload: any = { ...this.newUser };

    // Dërgo password vetëm nëse ka ndryshime
    if (this.editingUser) {
      payload.password = this.newUser.newPassword && this.newUser.newPassword.trim() !== ''
        ? this.newUser.newPassword
        : undefined;
    }

    // Fshi fushat që nuk nevojiten nga backend
    delete payload.newPassword;
    delete payload.confirmPassword;

    // Zgjidh request sipas gjendjes (edit / create)
    const request = this.editingUser
      ? this.userService.updateUser(this.newUser.user_id, payload)
      : this.userService.addUser(payload);

    request.subscribe({
      next: () => {
        this.fetchUsers();
        this.showModalCOO_CFO = false;
      },
      error: (err) => {
        console.error("Backend error:", err);
        alert(this.extractBackendErrors(err));
      }
    });
  }

  async openUpdateUserModalCOO_CFO(user: any) {
    this.editingUser = true;
    this.showModalCOO_CFO = true;

    try {
      const res: any = await this.userService.getUserById(user.user_id).toPromise();
      if (!res.success) return;

      const u = res.user;

      // Inicializo objektin
      this.newUser = {
        user_id: u.user_id,
        iduser: u.iduser,
        name: u.name,
        email: u.email,
        password: '',          // password nuk e marrim nga backend
        role: '',              // vendoset më poshtë
        createFor: 'department', // gjithmonë department
        department_id: u.department_id || this.currentUser.department_id,
        general_manager_id: u.general_manager_id || this.currentUser.user_id,
        company_id: null,
        project_id: null,
        project_name: null,
        newPassword: '',
        confirmPassword: ''
      };

      // Vendos role sipas kushteve
      if (this.currentUser.role === 'CFO') {
        this.newUser.role = 'AdmEmployee';
      } else if (this.currentUser.role === 'COO') {
        this.newUser.role = u.role || ''; // lejohet ndryshim nga dropdown
      }

    } catch (err) {
      console.error('Error fetching employee:', err);
      alert('Error fetching employee details.');
    }
  }

  loadSubs() {
    this.subsService.getAllSubs().subscribe(res => {
      if (res.success) {
        this.subsidiaries = res.subs;
      }
    });
  }

  onOrgChange() {
    if (!this.selectedOrg) return;

    // ✅ shumë e rëndësishme
    this.newUser.department_id = null;

    if (this.selectedOrg.type === 'company') {
      this.newUser.company_id = this.selectedOrg.company_id;
      this.newUser.subs_id = null;
      this.filterProjectsForCompany(this.selectedOrg.company_id);
      this.fetchGeneralManagers(this.selectedOrg.company_id);
    }

    if (this.selectedOrg.type === 'subs') {
      this.newUser.company_id = this.selectedOrg.company_id; // ✅ company i parent-it
      this.newUser.subs_id = this.selectedOrg.subs_id;
      this.filterProjectsForSubs(this.selectedOrg.subs_id);
      this.fetchCountryManagers(this.selectedOrg.subs_id);
      this.fetchGeneralManagers(this.selectedOrg.company_id);
    }
  }


  filterProjectsForCompany(companyId: number) {
    this.filteredProjects = this.projects.filter(p => p.company_id === companyId);
  }

  filterProjectsForSubs(subsId: number) {
    this.filteredProjects = this.projects.filter(p => p.subs_id === subsId);
  }
  fetchCountryManagers(subsId: any) {
    this.userService.getAllUsersBySubsId(subsId).subscribe({
      next: (res: any) => {
        if (res.success) {
          console.log("res fetchCountryManagers", res)
          // filtro përdoruesit me role "countrymanager"
          this.countryManagers = res.users.filter((u: any) => u.role?.toLowerCase() === 'countrymanager');
        }
      },
      error: (err) => console.error(err)
    });
  }
  compareOrg(o1: any, o2: any): boolean {
    if (!o1 || !o2) return false;
    if (o1.type !== o2.type) return false;
    if (o1.type === 'company') return o1.company_id === o2.company_id;
    if (o1.type === 'subs') return o1.subs_id === o2.subs_id;
    return false;
  }
  setSelectedOrgForUpdate() {
    if (this.newUser.subs_id) {
      this.selectedOrg = { type: 'subs', subs_id: this.newUser.subs_id, company_id: this.newUser.company_id };
    } else if (this.newUser.company_id) {
      this.selectedOrg = { type: 'company', company_id: this.newUser.company_id };
    }
  }

  compareProject(p1: any, p2: any) {
    return p1 === p2;
  }
  onCreateForChange() {
    // 🔴 RESET total i zgjedhjes së mëparshme
    this.selectedOrg = null;

    // 🔴 Reset fushat e lidhura
    this.newUser.company_id = null;
    this.newUser.subs_id = null;
    this.newUser.department_id = null;

    // 🔴 Reset managers
    this.newUser.general_manager_id = null;
    this.newUser.country_manager_id = null;

    // 🔴 Reset lista ndihmëse
    this.generalManagers = [];
    this.countryManagers = [];
    this.filteredProjects = [];

    // 🔴 Reset validation state (opsionale por shumë e mirë)
    setTimeout(() => {
      this.userForm?.controls['selectedOrg']?.reset();
    });
  }
  // ============================
  // Get users by company
  // ============================
  fetchUsersByCompany(companyId: any) {
    if (!companyId) {
      this.users = [];
      // this.totalUsers = 0;
      return;
    }

    this.userService.getAllUsersByCompanyId(companyId).subscribe({
      next: (res: any) => {
        // backend mund të kthejë { users: [] } ose array direkt
        this.users = res?.users || res || [];
        // this.totalUsers = this.users.length;
        this.updatePagination();
        console.log('Users:', this.users);
        // console.log('Total users:', this.totalUsers);
      },
      error: (err) => {
        console.error('Failed to fetch users by company', err);
        this.users = [];
        // this.totalUsers = 0;
      }
    });
  }
  fetchUsersBySubs(subsId: any) {
    // if (!subsId) {
    //   this.users = [];
    //   // this.totalUsers = 0;
    //   return;
    // }

    this.userService.getAllUsersBySubsId(subsId).subscribe({
      next: (res: any) => {
        // backend mund të kthejë { users: [] } ose array direkt
        this.users = res?.users || res || [];
        // this.totalUsers = this.users.length;
        this.updatePagination();
        console.log('Users:', this.users);
        // console.log('Total users:', this.totalUsers);
      },
      error: (err) => {
        console.error('Failed to fetch users by company', err);
        this.users = [];
        // this.totalUsers = 0;
      }
    });
  }
  onRoleChange() {
    // Nëse roli nuk është Employee → project_id duhet të jetë null
    if (this.newUser.role !== 'Employee') {
      this.newUser.project_id = null;
    }

    // Opsionale: pastrim i fushave të tjera sipas role-it
    if (this.newUser.role === 'Employee') {
      this.newUser.general_manager_id = null;
      this.newUser.country_manager_id = null;
    }
  }
  unTerminateUser(userId: number) {
    if (!confirm('Are you sure you want to Unterminate this employee?')) return;

    this.userService.unTerminateUser(userId, this.currentUserId).subscribe({
      next: (res) => {
        console.log('employee terminated', res);
        this.fetchUsers();
      },
      error: (err) => console.error(err)
    });
  }

  get displayRole(): string {
    if (!this.currentUser?.role) return '—';

    switch (this.currentUser.role) {
      case 'Employee':
        return 'Employee Project Based';
      case 'AdmEmployee':
        return 'Employee Permanent';
      case 'GeneralManager':
        return 'General Manager';
      case 'CountryManager':
        return 'Country Manager';
      case 'AdmManager':
        return 'Administrate Manager';
      default:
        return this.currentUser.role;
    }
  }

  onProjectChange(): void {
    if (!this.newUser.project_id) {
      this.newUser.diet = null;
      return;
    }

    const selectedProject = this.filteredProjects.find(
      p => p.project_id === this.newUser.project_id
    );

    this.newUser.diet = selectedProject?.diet ?? null;
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
  loadProcesses() {
    // Controlled
    this.processService.getMyControlledProcesses(this.currentUserId).subscribe({
      next: (res: any) => {
        this.controlledProcesses = res.processes || [];
        if (this.activeProcessTab === 'controller') this.updateProcessPagination();
      },
      error: err => console.error(err)
    });

    // Responsible
    this.processService.getMyResponsibleProcesses(this.currentUserId).subscribe({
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
  getIntegerPart(value: number | null | undefined): number {
    return value != null ? Math.floor(value) : 0;
  }
  toggleSalaryDetails() {
    this.showSalaryDetails = !this.showSalaryDetails;
  }
}
