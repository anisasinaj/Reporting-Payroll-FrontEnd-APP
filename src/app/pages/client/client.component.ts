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
import { ClientService } from '../../services/clientService/client.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';

@Component({
  selector: 'app-client',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './client.component.html',
})
export class ClientComponent implements OnInit {
  @ViewChild('clientForm') clientForm!: NgForm;

  clients: any[] = [];
  paginatedClients: any[] = [];

  loading = false;
  errorMsg = '';

  showModal = false;
  editingClient = false;

  newClient: any = {};
  currentClientId: any;

  searchText = '';
  currentPage = 1;
  pageSize = 100;
  totalPages = 1;
  role: string = '';
  userRole: string = '';
  currentUserId: any;
  currentUserDepartmentId: any;
  currentUserCompanyId: any;
  currentUserRole: string = '';
  currentUserSubsId: any;
  today: string = '';
  companies: any[] = [];
  departments: any[] = [];
  generalManagers: any[] = [];
  managers: any[] = [];
  departmentId: any;
  cfo: any;
  coo: any;
  selectedOrg: any = null;
  subsidiaries: any[] = [];
  company: any = null;
  constructor(
    private clientService: ClientService,
    private router: Router,
    private companyService: CompanyService,
    private departmentService: DepartmentService,
    private subsService: SubsService,
    private location: Location
  ) { }

  // ===========================================================
  // 🔹 INIT
  // ===========================================================
  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserCompanyId = user?.company_id || '';
    this.currentUserSubsId = user?.subs_id || '';

    const t = new Date();
    this.today = `${t.getFullYear()}-${('0' + (t.getMonth() + 1)).slice(-2)}-${('0' + t.getDate()).slice(-2)}`;

    // ==================== CLIENT LOAD ====================

    // // ADMIN / HR → mund të shohin të gjithë clientët
    // if (['administrator', 'hr', 'hrmanagement', 'coo'].includes(this.role)) {
    //   this.fetchClients();
    //   this.loadCompanies(); // të gjithë
    //   this.loadSubs();      // të gjithë
    // }

    // // MANAGER / CFO / GENERAL MANAGER → clientë sipas company
    // if (['manager', 'cfo', 'generalmanager'].includes(this.role)) {
    //   if (this.currentUserCompanyId) {
    //     this.fetchClientsByCompany(this.currentUserCompanyId);
    //     this.loadCompany(this.currentUserCompanyId); // vetëm kjo kompani në dropdown
    //     this.loadSub(this.currentUserSubsId); // vetëm ky subsidiary në dropdown
    //     this.subsidiaries = []; // nuk duhet t’i shfaqë filialet
    //   }
    //   if (this.currentUserSubsId) {
    //     // this.fetchClientsBySubs(this.currentUserSubsId);
    //     // this.loadCompany(this.currentUserCompanyId); // vetëm kjo kompani në dropdown
    //     this.loadSub(this.currentUserSubsId); // vetëm ky subsidiary në dropdown
    //     this.companies = []; // nuk duhet t’i shfaqë kompanitë
    //   }
    // }

    // // COUNTRY MANAGER → clientë sipas subsidiary
    // if (this.role === 'countrymanager') {
    //   this.fetchClientsByCompany(this.currentUserCompanyId);
    //   if (this.currentUserSubsId) {
    //     // this.fetchClientsBySubs(this.currentUserSubsId);
    //     this.loadCompany(this.currentUserCompanyId); // vetëm kjo kompani në dropdown
    //     this.loadSub(this.currentUserSubsId); // vetëm ky subsidiary në dropdown
    //     this.companies = []; // nuk duhet t’i shfaqë kompanitë
    //   }
    //   if (this.currentUserCompanyId) {

    //     this.loadCompany(this.currentUserCompanyId); // vetëm kjo kompani në dropdown
    //     // this.loadSub(this.currentUserSubsId); // vetëm ky subsidiary në dropdown
    //     this.subsidiaries = []; // nuk duhet t’i shfaqë filialet
    //   }
    // }
    this.fetchClients();
    this.loadCompanies(); // të gjithë
    this.loadSubs();
  }

  // Merr vetëm kompaninë e caktuar
  loadCompany(id: number) {
    this.companyService.getCompanyById(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.companies = [res.company]; // <-- e vendosim në array
          console.log("this.companies", this.companies);
        } else {
          console.error('Company not found');
        }
      },
      error: (err) => console.error(err)
    });
  }

  // Merr vetëm subsidiary-në e caktuar
  loadSub(id: number) {
    this.subsService.getSubsById(id).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.subsidiaries = [res.subs]; // <-- array me 1 element
          console.log("this.subsidiaries", this.subsidiaries);
        } else {
          console.error('Subsidiary not found');
        }
      },
      error: (err) => console.error(err)
    });
  }

  loadSubs() {
    this.subsService.getAllSubs().subscribe(res => {
      if (res.success) {
        this.subsidiaries = res.subs;
      }
    });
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


  fetchClientsByCompany(companyId: any) {
    this.clientService.getClientsByCompany(companyId).subscribe(res => {
      this.clients = res?.clients || res || [];
      this.updatePagination();
    });
  }

  fetchClientsBySubs(subsId: any) {
    this.clientService.getClientsBySubsId(subsId).subscribe(res => {
      this.clients = res?.clients || res || [];
      this.updatePagination();
    });
  }
  // ===========================================================
  // 🔹 FETCH CLIENTS
  // ===========================================================
  fetchClients() {
    this.loading = true;
    this.clientService.getAllClients().subscribe({
      next: (res: any) => {
        this.clients = res?.clients || res || [];
        this.updatePagination();
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.errorMsg = 'Failed to load clients';
        this.loading = false;
      }
    });
  }

  // ===========================================================
  // 🔹 ADD CLIENT
  // ===========================================================
  openAddClientModal() {
    this.editingClient = false;
    this.newClient = {};
    this.showModal = true;
  }

  // ===========================================================
  // 🔹 UPDATE CLIENT
  // ===========================================================
  async openUpdateClientModal(client: any) {
    this.editingClient = true;

    try {
      const res: any = await this.clientService.getClientById(client.client_id).toPromise();
      if (!res?.success) return;

      this.newClient = { ...res.client };

      // Map selectedOrg sipas company/subs
      if (res.client.company) {
        this.selectedOrg = {
          type: 'company',
          company_id: res.client.company.company_id,
          name: res.client.company.name
        };
      }
      if (res.client.subs) {
        this.selectedOrg = {
          type: 'subs',
          subs_id: res.client.subs.subs_id,
          company_id: res.client.subs.company_id,
          name: res.client.subs.subs_name
        };
      }

      this.showModal = true;

    } catch (err) {
      console.error('Error loading client:', err);
    }
  }


  // ===========================================================
  // 🔹 SAVE CLIENT (ADD / UPDATE)
  // ===========================================================
  saveClient() {
    if (!this.clientForm || this.clientForm.invalid) {
      Object.values(this.clientForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    const payload = { ...this.newClient };

    const request = this.editingClient
      ? this.clientService.updateClient(this.newClient.client_id, payload)
      : this.clientService.addClient(payload);

    request.subscribe({
      next: () => {
        // Pas suksesit
        this.fetchClients();
        this.closeModal();
      },
      error: err => {
        // Merr error-et nga backend
        const errorMsg = this.extractBackendErrors(err);
        console.error(err);
        alert(errorMsg); // ose mund ta shfaqësh në UI me toast/snackbar
      }
    });
  }

  // ----------------------------------------
  // Merr mesazhet e sakta nga backend
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Mesazhi i thjeshtë
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Objekti me errors (key → message)
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) {
        if (err.error.errors[key]) {
          msg += err.error.errors[key] + '\n';
        }
      }
    }

    // 3️⃣ Array me errors
    if (Array.isArray(err.error?.errors)) {
      err.error.errors.forEach((e: any) => {
        if (typeof e === 'string') msg += e + '\n';
        else if (e.message) msg += e.message + '\n';
      });
    }

    // 4️⃣ Nëse është string
    if (typeof err.error === 'string') {
      msg += err.error + '\n';
    }

    // 5️⃣ Fallback
    if (!msg.trim()) {
      msg = 'An error occurred while saving the client.';
    }

    return msg.trim();
  }


  // ===========================================================
  // 🔹 DELETE CLIENT (soft)
  // ===========================================================
  deleteClient(clientId: number) {
    if (!confirm('Are you sure you want to delete this client?')) return;

    this.clientService.deleteClient(clientId).subscribe({
      next: () => this.reloadClients(),
      error: err => console.error(err)
    });
  }

  reloadClients() {
    // ADMIN / HR → të gjithë
    if (['administrator', 'hr', 'hrmanagement', 'coo'].includes(this.role)) {
      this.fetchClients();
    }

    // MANAGER / CFO / GENERAL MANAGER → sipas company
    else if (['manager', 'cfo', 'generalmanager'].includes(this.role)) {
      if (this.currentUserCompanyId) {
        this.fetchClientsByCompany(this.currentUserCompanyId);
      }
    }

    // COUNTRY MANAGER → sipas subsidiary
    else if (this.role === 'countrymanager') {
      if (this.currentUserSubsId) {
        this.fetchClientsBySubs(this.currentUserSubsId);
      } else if (this.currentUserCompanyId) {
        this.fetchClientsByCompany(this.currentUserCompanyId);
      }
    }
  }

  // ===========================================================
  // 🔹 VIEW DETAILS
  // ===========================================================
  viewClientDetails(clientId: number) {
    this.router.navigate(['/dashboard/client', clientId]);
  }

  // ===========================================================
  // 🔹 MODAL
  // ===========================================================
  closeModal() {
    this.showModal = false;
  }

  // ===========================================================
  // 🔹 PAGINATION + SEARCH
  // ===========================================================
  updatePagination() {
    let filtered = this.clients;

    if (this.searchText) {
      const s = this.searchText.toLowerCase();
      filtered = filtered.filter(c =>
        c.name?.toLowerCase().includes(s) ||
        c.email?.toLowerCase().includes(s)
      );
    }

    this.totalPages = Math.ceil(filtered.length / this.pageSize);

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedClients = filtered.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }
  viewClient(clientId: number) {
    console.log("clientId", clientId)
    this.router.navigate(['/dashboard/client', clientId]);
  }
  // Compare function for ngModel to match objects correctly
  compareOrg(o1: any, o2: any) {
    if (!o1 || !o2) return false;
    return o1.type === o2.type && ((o1.type === 'company' && o1.company_id === o2.company_id)
      || (o1.type === 'subs' && o1.subs_id === o2.subs_id));
  }

  // Called whenever user changes the selection
  onOrgChange() {
    if (this.selectedOrg) {
      console.log('Selected Org:', this.selectedOrg);

      // Example: populate form fields based on selection
      if (this.selectedOrg.type === 'company') {
        this.newClient.company_id = this.selectedOrg.company_id;
        this.newClient.subs_id = null; // clear subsidiary if company selected
      } else if (this.selectedOrg.type === 'subs') {
        this.newClient.company_id = this.selectedOrg.company_id; // parent company
        this.newClient.subs_id = this.selectedOrg.subs_id;
      }
    } else {
      this.newClient.company_id = null;
      this.newClient.subs_id = null;
    }
  }
  exportClientsExcel(): void {
    const wsData: any[] = [
      ['Clients List'],
      [],
      [
        'ID',
        'Name',
        'Email',
        'Phone',
        'Company',
        'Subsidiary',
        'Latitude',
        'Longitude',
      ]
    ];

    this.clients.forEach(c => {
      wsData.push([
        c.client_id || '',
        c.name || '',
        c.email || '',
        c.phone || '',
        c.company_name || '',
        c.subs_name || '',
        c.latitude || '',
        c.longitude || '',
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream'
    });

    const filename = `Clients_${new Date().toLocaleDateString('en-GB')}.xlsx`;
    saveAs(blob, filename);
  }
  exportClientsPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('Clients List', 14, 15);

    const body = this.clients.map(c => [
      c.client_id || '',
      c.name || '',
      c.phone || '',
      c.company_name || '',
      c.subs_name || '',
      c.latitude || '',
      c.longitude || '',
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'ID',
        'Name',
        'Phone',
        'Company',
        'Subsidiary',
        'Latitude',
        'Longitude',
      ]],
      body,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [52, 152, 219] }
    });

    doc.save(`Clients_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}