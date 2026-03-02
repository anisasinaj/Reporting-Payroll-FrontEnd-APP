import { Component, OnInit } from "@angular/core";
import { CompanyService } from "../../services/companyService/company.service";
import { DepartmentService } from "../../services/departmentService/department.service";
import { NotificationService } from "../../services/notificationService/notification.service";
import { SubsService } from "../../services/subsService/subs.service";
import { UserService } from "../../services/userService/users.service";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { ProjectUpdateModalComponent } from "../project-update-modal/project-update-modal.component";


@Component({
  selector: 'app-send-notification',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './send-notification.component.html',
})
export class SendNotificationComponent implements OnInit {

  form: any = {
    title: '',
    description: '',
    type: 'ALL_STAFF',
    companyId: null,
    subsidiaryId: null,
    departmentId: null,
    selectedUsers: [], // përdoret për CUSTOM
    userIds: [] // do i plotësojmë në payload
  };

  searchTerm = '';
  allUsers: any[] = [];     // të gjithë userat për CUSTOM search
  activeUsers: any[] = [];  // të gjithë userat aktivë për ALL_STAFF
  customFilteredUsers: any[] = []; // search filter për CUSTOM
  filteredUsers: any[] = [];
  users: any[] = [];
  companies: any[] = [];
  subsidiaries: any[] = [];
  departments: any[] = [];

  loading = false;
  searchCustom = '';

  constructor(
    private notificationService: NotificationService,
    private userService: UserService,
    private companyService: CompanyService,
    private subsidiaryService: SubsService,
    private departmentService: DepartmentService
  ) { }

  // ================= INIT =================
  ngOnInit(): void {
    this.loadUsers();
    this.loadCompanies();
    this.loadSubsidiaries();
    this.loadDepartments();
    this.loadActiveUsers();  // ALL_STAFF
    this.loadAllUsers();     // CUSTOM
  }

  // ================= LOAD DATA =================

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        this.users = res.users || [];
        this.activeUsers = this.users.filter(u => u.terminated === false);

      },
      error: () => {
        alert('Error loading users');
      }
    });
  }
  loadActiveUsers() {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        this.users = res.users || [];
        this.activeUsers = this.users.filter(u => u.terminated === false);

      },
      error: () => {
        alert('Error loading users');
      }
    });
  }

  loadAllUsers() {
    this.userService.getAllUsers().subscribe((res: any) => {
      this.allUsers = res.users || [];
      this.customFilteredUsers = [...this.allUsers];
    });
  }

  loadCompanies() {
    this.companyService.getAllCompanies().subscribe({
      next: (res: any) => {
        this.companies = res.companies || [];
      }
    });
  }

  loadSubsidiaries() {
    this.subsidiaryService.getAllSubs().subscribe({
      next: (res: any) => {
        this.subsidiaries = res.subs || [];
      }
    });
  }

  loadDepartments() {
    this.departmentService.getAllDepartments().subscribe({
      next: (res: any) => {
        this.departments = res.departments || [];
      }
    });
  }

  // ================= TYPE CHANGE =================

  onTypeChange() {
    // reset selected fields
    this.form.companyId = null;
    this.form.subsidiaryId = null;
    this.form.departmentId = null;
    this.form.selectedUsers = [];
    this.searchCustom = '';
    if (this.form.type === 'CUSTOM') {
      this.showAllCustomUsers();
    }
  }

  // ================= CUSTOM SEARCH =================
  // 🔹 SEARCH CUSTOM USERS
  // searchUsersCustom() {
  //   const term = this.searchCustom.toLowerCase();
  //   this.customFilteredUsers = this.allUsers.filter(u =>
  //     u.username.toLowerCase().includes(term) ||
  //     u.email.toLowerCase().includes(term)
  //   );
  // }

  // 🔹 ADD SELECTED CUSTOM USER
  addCustomUser(user: any) {
    if (!this.form.selectedUsers.find((u: any) => u.user_id === user.user_id)) {
      this.form.selectedUsers.push(user);
    }
  }

  // 🔹 REMOVE SELECTED CUSTOM USER
  removeCustomUser(user: any) {
    this.form.selectedUsers = this.form.selectedUsers.filter((u: any) => u.user_id !== user.user_id);
  }

  // 🔹 VALIDATE FORM
  validateForm(): boolean {
    if (!this.form.title || !this.form.description) {
      alert('Title and Description are required');
      return false;
    }
    if (['COMPANY', 'SUBSIDIARY', 'DEPARTMENT'].includes(this.form.type)) {
      const idField = this.form.type === 'COMPANY' ? 'companyId' :
        this.form.type === 'SUBSIDIARY' ? 'subsidiaryId' : 'departmentId';
      if (!this.form[idField]) {
        alert('Please select ' + this.form.type);
        return false;
      }
    }
    if (this.form.type === 'CUSTOM' && this.form.selectedUsers.length === 0) {
      alert('Please select at least one user');
      return false;
    }
    return true;
  }

  // 🔹 Përditësojmë selectedUsers dhe userIds për COMPANY/SUBSIDIARY/DEPARTMENT
  updateUsersByType() {
    if (this.form.type === 'ALL_STAFF') {
      this.form.userIds = this.activeUsers.map(u => u.user_id);
      this.form.selectedUsers = [...this.activeUsers];
      console.log("this.form.selectedUsers", this.form.selectedUsers)

    } else if (this.form.type === 'COMPANY' && this.form.companyId) {
      this.userService.getAllUsersByCompanyId(this.form.companyId).subscribe((res: any) => {
        const users = (res.users || []).filter((u: any) => !u.terminated);
        this.form.selectedUsers = [...users];
        console.log("this.form.selectedUsers", this.form.selectedUsers)
        this.form.userIds = users.map((u: any) => u.user_id);
        this.filteredUsers = [...users];
      });
    } else if (this.form.type === 'SUBSIDIARY' && this.form.subsidiaryId) {
      this.userService.getAllUsersBySubsId(this.form.subsidiaryId).subscribe((res: any) => {
        const users = (res.users || []).filter((u: any) => !u.terminated);
        this.form.selectedUsers = [...users];
        console.log("this.form.selectedUsers", this.form.selectedUsers)

        this.form.userIds = users.map((u: any) => u.user_id);
        this.filteredUsers = [...users];
      });
    } else if (this.form.type === 'DEPARTMENT' && this.form.departmentId) {
      this.userService.getAllUsersByDepartmentId(this.form.departmentId).subscribe((res: any) => {
        const users = (res.users || []).filter((u: any) => !u.terminated);
        this.form.selectedUsers = [...users];
        console.log("this.form.selectedUsers", this.form.selectedUsers)

        this.form.userIds = users.map((u: any) => u.user_id);
        this.filteredUsers = [...users];
      });
    } else if (this.form.type === 'CUSTOM') {
      this.form.userIds = this.form.selectedUsers.map((u: any) => u.user_id);
      console.log("this.form.selectedUsers", this.form.selectedUsers)

    }
  }

  // 🔹 Ndryshimet në select thjesht thërrasin këtë metodë
  onCompanyChange() { this.updateUsersByType(); }
  onSubsidiaryChange() { this.updateUsersByType(); }
  onDepartmentChange() { this.updateUsersByType(); }

  // 🔹 Send Notification
  sendNotification() {
    if (!this.validateForm()) return;
    this.loading = true;

    // Për të gjitha tipet, sigurohemi që userIds të jenë përditësuar
    this.updateUsersByType();

    // Prit të mbarojë asinkroni vetëm për COMPANY/SUBSIDIARY/DEPARTMENT
    setTimeout(() => { // thjesht për të siguruar që subscribe ka kthyer të dhënat
      const payload = {
        title: this.form.title,
        description: this.form.description,
        type: this.form.type,
        companyId: this.form.companyId,
        subsidiaryId: this.form.subsidiaryId,
        departmentId: this.form.departmentId,
        userIds: this.form.userIds
      };
      console.log("payload", payload);

      this.notificationService.sendBulkNotification(payload).subscribe({
        next: () => {
          alert('Notification sent successfully');
          this.resetForm();
          this.loading = false;
        },
        error: () => {
          alert('Error sending notification');
          this.loading = false;
        }
      });
    }, 200); // 200ms timeout mjafton për të marrë userat nga serveri
  }


  resetForm() {
    this.form = {
      title: '',
      description: '',
      type: 'ALL_STAFF',
      companyId: null,
      subsidiaryId: null,
      departmentId: null,
      selectedUsers: [],
      userIds: []
    };
    this.customFilteredUsers = [...this.allUsers];
    this.searchCustom = '';
  }
  searchUsers() {
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.allUsers.filter(u =>
      u.username.toLowerCase().includes(term) &&
      !this.form.selectedUsers.some((su: any) => su.user_id === u.user_id)
    );
  }

  addUser(user: any) {
    if (!this.form.selectedUsers.some((u: any) => u.user_id === user.user_id)) {
      this.form.selectedUsers.push(user);
      // hiq nga filtered
      this.filteredUsers = this.filteredUsers.filter(u => u.user_id !== user.user_id);
    }
  }

  removeUser(user: any) {
    this.form.selectedUsers = this.form.selectedUsers.filter((u: any) => u.user_id !== user.user_id);

    // Opsionale: e vendos përsëri në filteredUsers për të zgjedhur sërish
    this.filteredUsers.push({ ...user, selected: false });
    this.filteredUsers.sort((a, b) => {
      const nameA = a.name || '';
      const nameB = b.name || '';
      return nameA.localeCompare(nameB);
    });
  }

  showAllCustomUsers() {
    this.filteredUsers = this.allUsers
      .filter(u => !u.terminated)  // vetëm user aktiv
      .map(u => ({ ...u, selected: this.form.selectedUsers.some((su: any) => su.user_id === u.user_id) }));
  }

  // search/filter për CUSTOM
  searchUsersCustom() {
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.allUsers
      .filter(u => !u.terminated)
      .filter(u =>
        (u.username || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term)
      )
      .map(u => ({ ...u, selected: this.form.selectedUsers.some((su: any) => su.user_id === u.user_id) }));
  }

  // toggle checkbox për user CUSTOM
  toggleUserSelection(user: any) {
    user.selected = !user.selected;

    if (user.selected) {
      if (!this.form.selectedUsers.some((u: any) => u.user_id === user.user_id)) {
        this.form.selectedUsers.push(user);
      }
    } else {
      this.form.selectedUsers = this.form.selectedUsers.filter((u: any) => u.user_id !== user.user_id);
    }
  }
  // Shto të gjithë userat e checkuar në selectedUsers
  addSelectedUsers() {
    this.filteredUsers.forEach(user => {
      if (user.selected && !this.form.selectedUsers.some((u: any) => u.user_id === user.user_id)) {
        this.form.selectedUsers.push(user);
      }
    });

    // Reset checkbox për userat që janë tashmë selected
    this.filteredUsers.forEach(u => {
      u.selected = this.form.selectedUsers.some((su: any) => su.user_id === u.user_id);
    });

    // Përditëso filteredUsers për të shmangur dyfishime
    this.filteredUsers = this.filteredUsers.filter(u => !this.form.selectedUsers.some((su: any) => su.user_id === u.user_id));
  }

}
