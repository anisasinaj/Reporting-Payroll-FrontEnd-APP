import { Component, OnInit, ViewChild } from '@angular/core';
import { ProjectService } from '../../services/projectService/projects.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ProjectUpdateModalComponent } from '../project-update-modal/project-update-modal.component';
import { ProjectDeleteModalComponent } from '../project-delete-modal/project-delete-modal.component';
import { UserService } from '../../services/userService/users.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompanyService } from '../../services/companyService/company.service';
import { SubsService } from '../../services/subsService/subs.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
import { TableUtilsService } from '../../services/table-utils.service';
import { TableColumnState } from '../../interfaces/TableColumnState';
import { TableColumnComponent } from '../table-column/table-column.component';

@Component({
  selector: 'app-projects',
  imports: [CommonModule, RouterModule, FormsModule, ProjectUpdateModalComponent, ProjectDeleteModalComponent, RequiredAsteriskDirective, TableColumnComponent],
  templateUrl: './projects.component.html',
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectForm') projectForm!: NgForm;
  projects: any[] = [];
  paginatedProjects: any[] = [];
  loading = false;
  errorMsg = '';
  role: string = '';
  showModal = false;
  editingProject: boolean = false;
  newProject: any = {};
  currentUserId: any;
  projectId: any;
  selectedManagerId: any;
  currentUserRole: string = '';
  // Search + Pagination
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 100;
  totalPages: number = 1;
  managers: any[] = [];
  companies: any[] = [];
  filteredManagers: any[] = [];
  selectedProject: any = null;
  updateModalVisible = false;
  deleteModalVisible = false;
  selectedProjectId: number | null = null;
  project: any = {};
  companyId: any;
  subsidiaries: any[] = [];
  selectedOrg: any = null;
  currentUserSubsId: any;
  activeProjectTab: string = 'Ongoing';
  pageSize = 100;
  filteredProjects: any[] = [];
  globalSearchTerm: string = '';
  columnState: TableColumnState[] = [];


  constructor(
    private projectService: ProjectService,
    private userService: UserService,
    private companyService: CompanyService,
    private subsService: SubsService,
    private location: Location,
    private tableUtils: TableUtilsService,
    private router: Router) { }

  ngOnInit(): void {


    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    this.companyId = user?.company_id || null;
    this.currentUserSubsId = user?.subs_id || '';
    console.log(" this.currentUserId", user)
    // Vetëm admin & HR shohin të gjithë projektet
    if (this.role === 'administrator' || this.role === 'hr' || this.role === 'hrmanagement' || this.role === 'coo') {
      this.fetchProjects();
      this.loadCompanies();
      this.loadSubs()
    }

    // Manager mund të shohë vetëm projektet që i janë caktuar
    if (this.role === 'manager' || this.role === 'admmanager') {
      this.fetchProjectsByManager();
    }

    if (this.role === 'generalmanager') {
      this.fetchProjectsByCompany();
    }

    if (this.role === 'employee' || this.role === 'admemployee') {
      this.fetchProjectsByEmploye();
    }
    if (this.role === 'countrymanager') {
      this.fetchProjectsBySubs(); // vetëm admin & HR shohin users
    }
    // this.loadManagers();
  }

  loadManagers() {
    let roleToFetch = 'manager'; // default

    // Nëse projectId === 1, marrim vetëm HRManagement
    if (this.projectId === 1) {
      roleToFetch = 'HRManagement';
    }
    console.log("this.projectId", this.projectId)
    console.log("roleToFetch", roleToFetch)
    // Thirrja në backend për të marrë përdoruesit me rolin e përshtatshëm
    this.userService.getUsersByRole(['manager', 'hrmanagement', 'admmanager']).subscribe(res => {
      if (res.success) {
        this.managers = res.users;
        console.log("this.managers", this.managers)
        // Nëse projekti është tashmë ngarkuar (update), cakto manager_id
        if (this.newProject?.manager_name) {
          const manager = this.managers.find(m => m.name === this.newProject.manager_name);
          if (manager) {
            this.newProject.manager_id = manager.user_id;
          }
        }
      }
    });
  }

  loadCompanies() {
    this.companyService.getAllCompanies().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.companies = res.companies;
          console.log("this.company", this.companies)
        } else {
          console.error('Company not found');
        }
      },
      error: (err) => console.error(err)
    });
  }


  fetchProjects() {
    this.loading = true;
    this.projectService.getAllProjects().subscribe({
      next: (res: any) => {
        this.projects = res?.projects || [];

        // *** Marrim user count për çdo projekt ***
        this.projects.forEach((p: any) => {
          this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
            p.total_users = uRes?.assignments?.length || 0;
          });
        });

        this.updatePagination();
        this.updateProjectTabCounts();

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load projects';
        this.loading = false;
      },
    });
  }



  fetchProjectsByManager() {
    this.loading = true;

    this.projectService.getProjectsByManagerId(this.currentUserId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projects = res.projects || [];

          // 🔥 Marrim totalin e userave për çdo projekt (+1)
          this.projects.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = (uRes?.assignments?.length || 0);
            });
          });
          this.updateProjectTabCounts();

          this.updatePagination();

        } else {
          this.projects = [];
        }

        this.loading = false;
      },

      error: (err) => {
        console.error('Error fetching projects by manager:', err);
        this.loading = false;
      },
    });
  }
  fetchProjectsByCompany() {
    this.loading = true;

    this.projectService.getProjectsByCompany(this.companyId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projects = res.projects || [];

          // 🔥 Marrim totalin e userave për çdo projekt
          this.projects.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = (uRes?.assignments?.length || 0);
            });
          });
          this.updateProjectTabCounts();
          this.updatePagination();
        } else {
          this.projects = [];
        }

        this.loading = false;
      },

      error: (err) => {
        console.error('Error fetching projects by company:', err);
        this.loading = false;
      },
    });
  }
  fetchProjectsBySubs() {
    this.loading = true;

    this.projectService.getProjectsBySubs(this.currentUserSubsId).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.projects = res.projects || [];

          // 🔥 Marrim totalin e userave për çdo projekt
          this.projects.forEach((p: any) => {
            this.userService.getUsersByProject(p.project_id).subscribe((uRes: any) => {
              p.total_users = (uRes?.assignments?.length || 0);
            });
          });
          this.updateProjectTabCounts();
          this.updatePagination();
        } else {
          this.projects = [];
        }

        this.loading = false;
      },

      error: (err) => {
        console.error('Error fetching projects by company:', err);
        this.loading = false;
      },
    });
  }

  fetchProjectsByEmploye() {
    this.loading = true;
    this.projectService.getProjectsByEmployee(this.currentUserId).subscribe({
      next: (res: any) => {
        if (res.success) {
          console.log("res.projects", res.projects)
          this.projects = res.projects;
          this.updateProjectTabCounts();
          this.updatePagination();
          console.log("this.projects", this.projects)
        } else {
          this.projects = [];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching projects by manager:', err);
        this.loading = false;
      },
    });
  }
  // ===========================================================
  // 🔹 ADD / UPDATE MODAL
  // ===========================================================
  openAddProjectModal() {
    this.editingProject = false;
    // this.newProject = {};
    this.newProject = {
      is_transfert: 0 // ✅ default: Pa Transferte
    };

    this.showModal = true;
    this.loadManagers();
  }

  openUpdateProjectModal(project: any) {
    console.log('Project received for update:', project);

    this.editingProject = true;
    this.showModal = true;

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
            this.userService.getUsersByRole(['manager', 'hrmanagement']).subscribe({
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





  closeModal() {
    this.showModal = false;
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
          this.fetchProjects();
          this.showModal = false;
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
      msg = this.editingProject ? 'Failed to update project.' : 'Failed to add project.';
    }

    return msg.trim();
  }


  viewProjectDetails(projectId: number) {
    console.log("projectId", projectId)
    this.router.navigate(['/dashboard/projects', projectId]);
  }
  // ===========================================================
  // 🔹 DELETE PROJECT
  // ===========================================================
  deleteProject(projectId: number) {
    if (!confirm('Are you sure you want to delete this project?')) return;

    this.projectService.deleteProject(projectId).subscribe({
      next: () => {
        console.log('Project deleted');
        this.fetchProjects();
      },
      error: (err) => console.error(err),
    });

  }

  // ===========================================================
  // 🔹 OPEN ASSIGN MODAL (vetëm për manager)
  // ===========================================================
  openAssignModal(project: any) {
    // Këtu mund të hap modal për caktimin e employees/managerëve
    console.log('Assign modal for project:', project);
  }
  // -------------------------------
  // SEARCH & PAGINATION
  // -------------------------------
  // updatePagination() {
  //   // Filter projects based on searchTerm
  //   let filtered = this.projects.filter(p =>
  //     p.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
  //     p.description?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
  //     (p.creator_name?.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
  //     (p.start_date && p.start_date.includes(this.searchTerm)) ||
  //     (p.end_date && p.end_date.includes(this.searchTerm))
  //   );

  //   this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
  //   if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

  //   const start = (this.currentPage - 1) * this.itemsPerPage;
  //   const end = start + this.itemsPerPage;
  //   this.paginatedProjects = filtered.slice(start, end);
  //   console.log("this.paginatedProjects", this.paginatedProjects)
  // }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  openUpdateModal(project: any) {

    this.selectedProject = { ...project }; // kopjo për të shmangur ndryshime direkte

    this.updateModalVisible = true;
  }

  openDeleteModal(projectId: number) {
    this.selectedProject = { project_id: projectId };
    this.deleteModalVisible = true;
  }

  onDeleteCompleted() {
    this.fetchProjects();
    this.deleteModalVisible = false;
  }

  exportProjectsExcel(): void {
    const wsData: any[] = [
      ['All Projects'],
      [],
      ['Name', 'Description', 'Start Date', 'Deadline', 'Manager', 'Created By']
    ];

    this.projects.forEach(p => {
      wsData.push([
        p.name || '',
        p.description || '',
        p.start_date ? new Date(p.start_date).toLocaleDateString() : '',
        p.end_date ? new Date(p.end_date).toLocaleDateString() : '',
        p.manager_name || '',
        p.creator_name || ''
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Projects');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `Projects_List_${new Date().toLocaleDateString('en-GB')}.xlsx`);
  }
  exportProjectsPDF(): void {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    doc.setFontSize(16);
    doc.text('All Projects', 14, 15);

    const body = this.projects.map(p => [
      p.name || '',
      p.description || '',
      p.start_date ? new Date(p.start_date).toLocaleDateString() : '',
      p.end_date ? new Date(p.end_date).toLocaleDateString() : '',
      p.manager_name || '',
      p.creator_name || ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [['Name', 'Description', 'Start Date', 'Deadline', 'Manager', 'Created By']],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    doc.save(`Projects_List_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  onCompanyChange() {
    const companyId = this.newProject.company_id;

    this.filteredManagers = this.managers.filter(
      m => m.company_id == companyId
    );

    // reset manager
    this.newProject.manager_id = "";
  }
  get minEndDate(): string {
    return this.newProject.start_date || '';
  }

  loadSubs() {
    this.subsService.getAllSubs().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.subsidiaries = res.subs;
        }
      },
      error: err => console.error(err)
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

  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
  changeProjectSubTab(status: string) {
    this.activeProjectTab = status;
    this.currentPage = 1;
    this.updatePagination();
    this.updateTabPagination();
  }


  // updatePagination() {
  //   // 1️⃣ Filtrimi bazë sipas tab-it aktiv
  //   let data = this.projects.filter(p => p.status === this.activeProjectTab);

  //   // 2️⃣ GLOBAL SEARCH
  //   if (this.globalSearchTerm) {
  //     const term = this.globalSearchTerm.toLowerCase();
  //     data = data.filter(p =>
  //       (p.name?.toLowerCase().includes(term)) ||
  //       (p.description?.toLowerCase().includes(term)) ||
  //       (p.manager_name?.toLowerCase().includes(term)) ||
  //       (p.company_name?.toLowerCase().includes(term)) ||
  //       (p.subs_name?.toLowerCase().includes(term))
  //     );
  //   }

  //   // 3️⃣ Kolona Transfer: e konvertojmë në tekst për shfaqje
  //   data = data.map(p => ({
  //     ...p,
  //     is_transfert_text: p.is_transfert === 1 ? 'Me Transfert' : 'Pa Transfert'
  //   }));

  //   // 4️⃣ APPLY COLUMN FILTERS
  //   if (this.columnState?.length) {
  //     // Nëse filtrimi është mbi Transfer Type, e aplikojmë mbi 0/1
  //     const mappedColumnState = this.columnState.map(c => {
  //       if (c.field === 'is_transfert_text' && c.filters?.length) {
  //         return {
  //           ...c,
  //           filters: c.filters.map(f => f === 'Me Transfert' ? 1 : 0),
  //           field: 'is_transfert' // filtrimi real mbi fushën origjinale
  //         };
  //       }
  //       return c;
  //     });
  //     this.paginatedProjects = this.tableUtils.apply(data, mappedColumnState);
  //   } else {
  //     this.paginatedProjects = data;
  //   }

  //   // 5️⃣ Pagination
  //   this.totalPages = Math.ceil(this.paginatedProjects.length / this.pageSize);
  //   const start = (this.currentPage - 1) * this.pageSize;
  //   this.paginatedProjects = this.paginatedProjects.slice(start, start + this.pageSize);
  // }
  updatePagination() {
    let data = [...this.projects]; // Merr të gjitha projektet

    // 1️⃣ GLOBAL SEARCH
    if (this.globalSearchTerm) {
      const term = this.globalSearchTerm.toLowerCase();

      // Filtrimi i projekteve që përputhen
      const filtered = data.filter(p =>
        (p.name?.toLowerCase().includes(term)) ||
        (p.description?.toLowerCase().includes(term)) ||
        (p.manager_name?.toLowerCase().includes(term)) ||
        (p.company_name?.toLowerCase().includes(term)) ||
        (p.subs_name?.toLowerCase().includes(term))
      );

      // 2️⃣ Vendos tab-in aktiv sipas projektit të parë që gjendet
      if (filtered.length > 0) {
        this.activeProjectTab = filtered[0].status; // tab-i ku gjendet projekti
      }

      data = filtered;
    } else {
      // Nëse nuk ka global search, filtro sipas tab-it aktiv
      data = data.filter(p => p.status === this.activeProjectTab);
    }

    // 3️⃣ Kolona Transfer: e konvertojmë në tekst
    data = data.map(p => ({
      ...p,
      is_transfert_text: p.is_transfert === 1 ? 'Me Transfert' : 'Pa Transfert'
    }));

    // 4️⃣ APPLY COLUMN FILTERS
    if (this.columnState?.length) {
      const mappedColumnState = this.columnState.map(c => {
        if (c.field === 'is_transfert_text' && c.filters?.length) {
          return {
            ...c,
            filters: c.filters.map(f => f === 'Me Transfert' ? 1 : 0),
            field: 'is_transfert'
          };
        }
        return c;
      });
      this.paginatedProjects = this.tableUtils.apply(data, mappedColumnState);
    } else {
      this.paginatedProjects = data;
    }

    // 5️⃣ Pagination
    this.totalPages = Math.ceil(this.paginatedProjects.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedProjects = this.paginatedProjects.slice(start, start + this.pageSize);
  }

  updateTabPagination() {
    // 1️⃣ Fillimisht marrim vetëm projektet e tab-it aktual
    let data = this.projects.filter(p => p.status === this.activeProjectTab);

    // 2️⃣ Search brenda tab-it
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      data = data.filter(p =>
        (p.name?.toLowerCase().includes(term)) ||
        (p.description?.toLowerCase().includes(term)) ||
        (p.manager_name?.toLowerCase().includes(term)) ||
        (p.company_name?.toLowerCase().includes(term)) ||
        (p.subs_name?.toLowerCase().includes(term))
      );
    }

    // 3️⃣ Kolona Transfer: e konvertojmë në tekst
    data = data.map(p => ({
      ...p,
      is_transfert_text: p.is_transfert === 1 ? 'Me Transfert' : 'Pa Transfert'
    }));

    // 4️⃣ Apply column filters
    if (this.columnState?.length) {
      const mappedColumnState = this.columnState.map(c => {
        if (c.field === 'is_transfert_text' && c.filters?.length) {
          return {
            ...c,
            filters: c.filters.map(f => f === 'Me Transfert' ? 1 : 0),
            field: 'is_transfert'
          };
        }
        return c;
      });
      this.paginatedProjects = this.tableUtils.apply(data, mappedColumnState);
    } else {
      this.paginatedProjects = data;
    }

    // 5️⃣ Pagination
    this.totalPages = Math.ceil(this.paginatedProjects.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedProjects = this.paginatedProjects.slice(start, start + this.pageSize);
  }




  resetFilters() {
    this.globalSearchTerm = '';
    this.columnState.forEach(c => {
      c.sortDirection = null;
      c.filters = [];
    });
    this.updatePagination();
  }

  onColumnChange(state: TableColumnState) {

    const index = this.columnState.findIndex(c => c.field === state.field);

    if (index >= 0) {
      this.columnState[index] = state;
    } else {
      this.columnState.push(state);
    }

    this.currentPage = 1;
    this.updatePagination();
  }

  projectTabCounts: any = {
    Accepted: 0,
    Ongoing: 0,
    Pending: 0,
    Closed: 0
  };
  updateProjectTabCounts() {
    this.projectTabCounts = {
      Accepted: 0,
      Ongoing: 0,
      Pending: 0,
      Closed: 0
    };

    this.projects.forEach(p => {
      if (this.projectTabCounts[p.status] !== undefined) {
        this.projectTabCounts[p.status]++;
      }
    });
  }


}
