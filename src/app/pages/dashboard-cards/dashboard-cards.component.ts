import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { DASHBOARD_CARDS_BY_ROLE } from '../dashboard-cards.config';
import { DashboardCard } from '../dashboard-card.model';
import { CommonModule } from '@angular/common';
import { ProcessService } from '../../services/processService/process.service';
import { UserService } from '../../services/userService/users.service';
import { AuthService } from '../../core/auth.service';
import { ProjectService } from '../../services/projectService/projects.service';
import { CompanyService } from '../../services/companyService/company.service';
import { DepartmentService } from '../../services/departmentService/department.service';
import { SubsService } from '../../services/subsService/subs.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard-cards',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dashboard-cards.component.html',
})
export class DashboardCardsComponent implements OnInit {

  role!: string;
  cards: DashboardCard[] = [];
  username: any;
  todayISO!: string;
  reportDeadline: any;
  countdown: string = '';
  activeProcessTab: string = 'controller';
  controlledProcesses: any[] = [];
  responsibleProcesses: any[] = [];
  currentUserId: any;
  currentUserDepartmentId: any;
  currentUserCompanyId: any;
  currentUserRole: string = '';
  paginatedProcesses: any[] = [];
  currentProcessPage: number = 1;
  totalProcessPages: number = 1;
  searchProcessTerm: string = '';
  showSalaryDetails: boolean = false;
  currentUserSubsId: any;
  constructor(private router: Router,
    private processService: ProcessService,
    private userService: UserService,
    private authService: AuthService,
    private projectService: ProjectService,
    private companyService: CompanyService,
    private departmentService: DepartmentService,
    private subsService: SubsService,
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.username = user.name;
    this.role = localStorage.getItem('role') || '';
    this.cards = DASHBOARD_CARDS_BY_ROLE[this.role] || [];
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    this.currentUserDepartmentId = user?.department_id || '';
    this.currentUserCompanyId = user?.company_id || '';
    this.currentUserSubsId = user?.subs_id || '';
    this.setReportDeadline();
    this.updateCountdown();
    setInterval(() => this.updateCountdown(), 1000);

    this.loadProcesses();
  }

  goTo(route: string) {
    this.router.navigate(['/dashboard', route]);
  }

  logout() {
    // Fshi token-in nga localStorage
    localStorage.removeItem('authToken');
    // Opsional: fshi edhe user info
    localStorage.removeItem('user');

    // Ridrejto te login
    this.router.navigate(['/login']);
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

}
