import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DepartmentService } from '../../services/departmentService/department.service';
import { UserService } from '../../services/userService/users.service';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';

@Component({
  selector: 'app-department-dettail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './department-dettail.component.html',
})
export class DepartmentDettailComponent implements OnInit {
  @ViewChild('userForm') userForm!: NgForm;

  departmentId!: number;
  department: any = null;
  users: any[] = [];
  projects: any[] = [];
  role: string = '';
  activeTab: string = 'users';
  totalUsers: any;
  usersPerPage = 25;
  currentUserPage = 1;
  totalUserPages = 1;
  paginatedUsers: any[] = [];
  searchUserTerm: string = '';

  projectsPerPage = 25;
  currentProjectPage = 1;
  totalProjectPages = 1;
  paginatedProjects: any[] = [];
  searchProjectTerm: string = '';
  generalManagers: any[] = [];
  showModal = false;
  editingUser = false;
  newUser: any = {};
  cfo: any = null;
  coo: any = null;
  currentUserId: any;
  constructor(
    private route: ActivatedRoute,
    private departmentService: DepartmentService,
    private userService: UserService, // nëse ke users për department
    private router: Router,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';
    this.departmentId = +this.route.snapshot.paramMap.get('id')!;
    if (this.departmentId) {
      this.loadDepartment(this.departmentId);
      this.fetchGeneralManagers();
      this.getUsersFromDepratment();
      this.loadDepartmentRoles();
    }
  }

  loadDepartment(id: number) {
    this.departmentService.getDepartmentById(id).subscribe({
      next: (res: any) => {
        this.department = res.department || res;
      },
      error: (err) => console.error(err)
    });
  }

  getUsersFromDepratment() {
    this.userService.getAllUsersByDepartmentId(this.departmentId).subscribe(res => {
      if (res.success) {
        this.users = res.users;
        console.log("res", res)
        this.totalUsers = this.users.length;
        this.totalUserPages = Math.ceil(this.users.length / this.usersPerPage);
        this.updateUserPagination();
      } else {
        this.users = [];
      }
    });
  }

  updateUserPagination() {
    const filtered = this.filteredUsers;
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

  get filteredUsers() {
    const term = this.searchUserTerm.toLowerCase();
    return this.users.filter(u =>
      u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
    );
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
        this.getUsersFromDepratment(); // rifresko listën
      },
      error: (err) => console.error(err)
    });
  }
  deleteUser(userId: number) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    this.userService.deleteUser(userId).subscribe({
      next: (res) => {
        console.log('Employee deleted', res);
        this.getUsersFromDepratment(); // rifresko listën
      },
      error: (err) => console.error(err)
    });
  }
  viewUserDetails(userId: number) {
    console.log("userId", userId)
    this.router.navigate(['/dashboard/users', userId]);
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
    payload.department_id = this.departmentId;
    payload.general_manager_id = this.generalManagers[0]?.user_id || null;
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
        this.getUsersFromDepratment();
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
    this.userService.getAllGeneralManagersByDepartmentId(this.departmentId).subscribe({
      next: (res) => {
        console.log("res managers", res)
        this.generalManagers = res.generalManagers;
        if (this.generalManagers?.length === 1) {
          this.newUser.general_manager_id = this.generalManagers[0].user_id;
        }
      },
      error: (err) => console.error("Error loading managers:", err)
    });
  }
  loadDepartmentRoles() {

    // Merr CFO
    this.userService.getCFOByDepartmentId(this.departmentId).subscribe({
      next: (res) => {
        console.log("res getCFOByDepartmentId", res)
        this.cfo = res?.CFOs || [];
      },
      error: () => {
        this.cfo = null;
      }
    });

    // Merr COO
    this.userService.getCOOByDepartmentId(this.departmentId).subscribe({
      next: (res) => {
        console.log("res getCOOByDepartmentId", res)
        this.coo = res?.COOs || [];

      },
      error: () => {
        this.coo = null;
      }
    });
  }
  goBack() {
    this.router.navigate(['/dashboard/company']);
  }

  goForward() {
    window.history.forward();
  }

}
