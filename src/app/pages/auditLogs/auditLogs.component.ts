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
import { ContractService } from '../../services/contractService/contract.service';
import { SubsService } from '../../services/subsService/subs.service';
import { ClientService } from '../../services/clientService/client.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
import { LogsService } from '../../services/logsService/logs.service';
import { ReportService } from '../../services/reportService/report.service';
@Component({
  selector: 'app-auditLogs',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './auditLogs.component.html',
})
export class AuditLogsComponent implements OnInit {


  logs: any[] = [];
  paginatedLogs: any[] = [];

  loading = false;
  errorMsg = '';

  searchTerm: string = '';

  currentPage: number = 1;
  itemsPerPage: number = 100;
  totalPages: number = 1;

  role: string = '';
  modalJson: any = null;
  modalTitle: string = '';
  showModal: boolean = false;

  constructor(private logsService: LogsService,
    private reportService: ReportService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();

    // mund të vendosësh role check nëse do
    this.fetchLogs();
  }

  // ================= FETCH LOGS =================
  fetchLogs() {
    this.loading = true;

    this.logsService.getAllAuditLogs().subscribe({
      next: (res: any) => {
        this.logs = res.logs || res || [];
        this.updatePagination();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load audit logs';
        this.loading = false;
      }
    });
  }

  // ================= SEARCH + PAGINATION =================
  updatePagination() {
    const term = this.searchTerm.toLowerCase();

    const filtered = this.logs.filter(log => {
      // iterojmë mbi të gjitha fushat e logut
      return Object.keys(log).some(key => {
        const value = log[key];

        if (value === null || value === undefined) return false;

        // JSON ose objekt -> e shndërrojmë në string
        if (typeof value === 'object') {
          return JSON.stringify(value).toLowerCase().includes(term);
        }

        // string ose number -> e konvertojmë në string dhe kontrollojmë
        return String(value).toLowerCase().includes(term);
      });
    });

    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages || 1;
    }

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    this.paginatedLogs = filtered.slice(start, end);
  }


  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // ================= HELPER =================
  onSearchChange() {
    this.currentPage = 1;
    this.updatePagination();
  }

  toggleExpand(log: any, type: 'old' | 'new') {
    if (type === 'old') {
      log._expandOld = !log._expandOld;
    } else {
      log._expandNew = !log._expandNew;
    }
  }
  isClickable(log: any): boolean {
    return (
      log.record_id &&
      (log.action === 'CREATE' || log.action === 'UPDATE')
    );
  }
  handleRecordClick(log: any) {
    if (log.table_name === 'reports') {
      this.goToReport(log.record_id);
    }
    else if (log.table_name === 'processes') {
      this.router.navigate(['/dashboard/process', log.record_id]);
    }

  }

  goToReport(reportId: number) {
    this.reportService.getReportById(reportId).subscribe({
      next: (res) => {
        const report = res.report;
        console.log("report", report)

        const date = report.report_date;          // sigurohu që emri përputhet me backend
        const projectId = report.project_id;

        this.router.navigate(
          ['/dashboard/projectreportdettail'],
          {
            queryParams: {
              date: date,
              projectId: projectId
            }
          }
        );
      },
      error: (err) => {
        console.error('Failed to load report', err);
        alert('Cannot open report details');
      }
    });
  }
  openJsonModal(jsonData: any, title: string) {
    this.modalJson = jsonData;
    this.modalTitle = title;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.modalJson = null;
    this.modalTitle = '';
  }

}
