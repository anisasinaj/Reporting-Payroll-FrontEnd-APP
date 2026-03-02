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
@Component({
  selector: 'app-contract',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './contract.component.html',
})
export class ContractComponent implements OnInit {
  @ViewChild('contractForm') contractForm!: NgForm;

  contracts: any[] = [];
  paginatedContracts: any[] = [];
  loading = false;
  errorMsg = '';
  role: string = '';
  showModal = false;
  editingContract: boolean = false;
  newContract: any = {};
  currentUserId: any;
  searchTerm: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 100;
  totalPages: number = 1;
  companies: any[] = [];
  companyId: any;
  subsId: any;
  selectedOrg: any = null;
  subsidiaries: any[] = [];
  overdueContracts: any[] = [];
  allClients: any[] = [];
  editingContractId: number | null = null;
  showAddContractModal: boolean = false;
  clientContracts: any[] = [];
  searchContractTerm: string = '';
  currentContractPage: number = 1;
  contractsPerPage: number = 10;
  totalContractPages: number = 1;
  maintenanceOptions: number[] = [];

  constructor(
    private contractService: ContractService,
    private companyService: CompanyService,
    private router: Router,
    private subsService: SubsService,
    private clientService: ClientService,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';
    this.companyId = user?.company_id || null;
    this.subsId = user?.subs_id || null;
    if (['administrator', 'hr', 'hrmanagement', 'coo'].includes(this.role)) {
      this.fetchContracts();
      this.loadCompanies();
      this.loadSubs();
      this.loadAllClients();
    }

    if (['generalmanager', 'manager'].includes(this.role)) {
      this.fetchContractsByCompany();
      this.loadAllClients();
      this.loadCompany(this.companyId);
      this.loadSub(this.subsId);
    }
    if (['countrymanager'].includes(this.role)) {
      this.fetchContractsBySubs();
      this.loadAllClients();
      // this.loadCompanies();
    }
    // this.loadContractsWithOverdue();
  }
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
  loadCompanies() {
    this.companyService.getAllCompanies().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.companies = res.companies;
        }
      },
      error: (err) => console.error(err)
    });
  }
  loadAllClients() {
    this.clientService.getAllClients().subscribe({
      next: (res: any) => {
        if (res?.success && res.clients) {
          this.allClients = res.clients;
        }
      },
      error: (err) => console.error('Error loading clients:', err)
    });
  }


  fetchContracts() {
    this.loading = true;
    this.contractService.getAllContracts().subscribe({
      next: (res: any) => {
        this.contracts = res.contracts || [];
        console.log("res.contracts", res.contracts)
        this.updatePagination();
        this.loading = false;
        // this.loadContractsWithOverdue();
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load contracts';
        this.loading = false;
      },
    });
  }
  fetchContractsByCompany() {
    this.loading = true;

    this.contractService.getContractsByCompanyId(this.companyId).subscribe({
      next: (res: any) => {
        this.contracts = res.contracts || [];
        this.updatePagination();
        this.loading = false;
        // this.loadContractsWithOverdue();
      },

      error: (err) => {
        console.error('Error loading contracts by company:', err);
        this.errorMsg = 'Failed to load company contracts';
        this.loading = false;
      }
    });
  }

  fetchContractsBySubs() {
    this.loading = true;

    this.contractService.getContractsBySubsId(this.subsId).subscribe({
      next: (res: any) => {
        this.contracts = res.contracts || [];
        this.updatePagination();
        this.loading = false;
        // this.loadContractsWithOverdue();
      },

      error: (err) => {
        console.error('Error loading contracts by company:', err);
        this.errorMsg = 'Failed to load company contracts';
        this.loading = false;
      }
    });
  }
  // openAddContractModal() {
  //   this.editingContract = false;
  //   this.newContract = {};
  //   this.showModal = true;
  // }

  // openUpdateContractModal(contract: any) {
  //   this.editingContract = true;
  //   this.newContract = { ...contract };
  //   this.showModal = true;
  // }
  // openAddContractModal() {
  //   this.editingContract = false;
  //   this.newContract = {};
  //   this.selectedOrg = null;
  //   this.showModal = true;

  //   this.loadCompanies();
  //   this.loadSubs();
  // }
  openUpdateContractModal(contract: any) {
    this.editingContract = true;
    this.showModal = true;

    this.newContract = { ...contract };

    this.loadCompanies();
    this.loadSubs();

    setTimeout(() => {
      this.setSelectedOrgForUpdate();
    });
  }

  closeModal() {
    this.showAddContractModal = false;
    this.editingContract = false;
    this.editingContractId = null;
    this.resetNewContract();
  }


  // === Save contract ===
  saveContract() {
    this.newContract.created_from = this.currentUserId;
    // validation frontend
    if (
      !this.newContract.name ||
      !this.newContract.client_id ||
      !this.newContract.contract_connection ||
      !this.newContract.contract_type ||
      !this.newContract.start_date
    ) {
      alert('Please fill all required fields!');
      return;
    }
    if (!this.newContract.total_maintenances) {
      alert('Total maintenances is required');
      return;
    }

    const request = this.editingContract
      ? this.contractService.updateContract(this.editingContractId!, this.newContract)
      : this.contractService.addContract(this.newContract);

    request.subscribe({
      next: (res: any) => {
        if (this.editingContract) {
          const index = this.clientContracts.findIndex(
            c => c.contract_id === this.editingContractId
          );
          if (index !== -1) {
            this.clientContracts[index] = res.contract;
          }
        } else {
          this.clientContracts.push(res.contract);
        }

        if (['administrator', 'hr', 'hrmanagement', 'coo'].includes(this.role)) {
          this.fetchContracts();
        }

        if (['generalmanager'].includes(this.role)) {
          this.fetchContractsByCompany();
        }
        this.closeModal();
      },
      error: (err) => {
        console.error('Backend error:', err);
        alert(this.extractBackendErrors(err));
      }
    });
  }

  updateContractPagination() {
    const filtered = this.filteredContracts;
    this.totalContractPages = Math.ceil(filtered.length / this.contractsPerPage);
    if (this.currentContractPage > this.totalContractPages) this.currentContractPage = 1;
    const start = (this.currentContractPage - 1) * this.contractsPerPage;
    const end = start + this.contractsPerPage;
    this.paginatedContracts = filtered.slice(start, end);
  }

  get filteredContracts() {
    const term = this.searchContractTerm.trim().toLowerCase();
    if (!term) return this.clientContracts;

    return this.clientContracts.filter(c =>
      c.name?.toLowerCase().includes(term) ||
      c.contract_type?.toLowerCase().includes(term) ||
      c.contract_connection?.toLowerCase().includes(term) ||
      c.price?.toString().includes(term) ||
      c.duration_years?.toString().includes(term)
    );
  }
  loadClients() {
    this.clientService.getAllClients().subscribe((res: any) => {
      this.allClients = res.clients || [];
    });
  }
  private extractBackendErrors(err: any): string {
    let msg = '';
    if (err.error?.message) msg += err.error.message + '\n';
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) msg += err.error.errors[key] + '\n';
    }
    if (Array.isArray(err.error?.errors)) err.error.errors.forEach((e: any) => msg += e + '\n');
    if (typeof err.error === 'string') msg += err.error + '\n';
    if (!msg.trim()) msg = 'Failed to save contract.';
    return msg.trim();
  }

  deleteContract(contractId: number) {
    if (!confirm('Are you sure you want to delete this contract?')) return;
    this.contractService.deleteContract(contractId).subscribe({
      next: () => this.fetchContracts(),
      error: (err) => console.error(err)
    });
  }

  viewContractDetails(contractId: number) {
    this.router.navigate(['/dashboard/contracts', contractId]);
  }

  updatePagination() {
    const filtered = this.contracts.filter(c =>
      c.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      (c.company_name?.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
      (c.start_date && c.start_date.includes(this.searchTerm)) ||
      (c.end_date && c.end_date.includes(this.searchTerm))
    );

    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedContracts = filtered.slice(start, start + this.itemsPerPage);
    console.log('paginatedContracts', this.paginatedContracts); // 🔍 kontrollo këtu

  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  get minEndDate(): string {
    return this.newContract.start_date || '';
  }

  exportContractsExcel(): void {
    const wsData: any[] = [
      ['All Contracts'],
      [],
      ['Name', 'Description', 'Start Date', 'End Date', 'Company', 'Created By']
    ];

    this.contracts.forEach(c => {
      wsData.push([
        c.name || '',
        c.description || '',
        c.start_date ? new Date(c.start_date).toLocaleDateString() : '',
        c.end_date ? new Date(c.end_date).toLocaleDateString() : '',
        c.company_name || '',
        c.creator_name || ''
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contracts');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `Contracts_List_${new Date().toLocaleDateString('en-GB')}.xlsx`);
  }

  exportContractsPDF(): void {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setFontSize(16);
    doc.text('All Contracts', 14, 15);

    const body = this.contracts.map(c => [
      c.name || '',
      c.description || '',
      c.start_date ? new Date(c.start_date).toLocaleDateString() : '',
      c.end_date ? new Date(c.end_date).toLocaleDateString() : '',
      c.company_name || '',
      c.creator_name || ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [['Name', 'Description', 'Start Date', 'End Date', 'Company', 'Created By']],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] },
    });

    doc.save(`Contracts_List_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  onOrgChange(isUpdate: boolean = false) {
    if (!this.selectedOrg) return;

    if (this.selectedOrg.type === 'company') {
      this.newContract.company_id = this.selectedOrg.company_id;
      this.newContract.subs_id = null;
    }

    if (this.selectedOrg.type === 'subs') {
      this.newContract.company_id = this.selectedOrg.company_id;
      this.newContract.subs_id = this.selectedOrg.subs_id;
    }
  }
  setSelectedOrgForUpdate() {
    if (this.newContract.subs_id) {
      this.selectedOrg = {
        type: 'subs',
        subs_id: this.newContract.subs_id,
        company_id: this.newContract.company_id
      };
    } else if (this.newContract.company_id) {
      this.selectedOrg = {
        type: 'company',
        company_id: this.newContract.company_id
      };
    }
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
  isEmployeeRole(): boolean {
    return ['employee', 'admemployee'].includes(this.role?.toLowerCase());
  }
  // Kontrollon nëse kontrata ka ticket ose maintenance overdue
  isContractOverdue(contract: any): boolean {
    console.log("contract", contract)
    // Kontrollo ticket
    const hasOverdueTicket = contract.tickets?.some((t: any) => {
      if (!t.overdue_datetime) return false;
      const now = new Date();
      const overdue = new Date(t.overdue_datetime);
      return overdue < now && !t.resolved_at;
    });

    // Kontrollo maintenance
    const hasOverdueMaintenance = contract.maintenances?.some((m: any) => {
      if (!m.overdue_date) return false;
      const now = new Date();
      const overdue = new Date(m.overdue_date);
      return overdue < now && !m.maintenance_date;
    });

    return hasOverdueTicket || hasOverdueMaintenance;
  }
  // =================== CONTRACT COMPONENT ===================
  // loadContractsWithOverdue() {
  //   this.contractService.getContractsOverdue().subscribe({
  //     next: (res: any) => {
  //       const overdueContracts = res.contracts || [];

  //       // Vendos has_overdue tek kontratat ekzistuese
  //       this.contracts = this.contracts.map(c => ({
  //         ...c,
  //         has_overdue: overdueContracts.some((oc: any) => oc.contract_id === c.contract_id)
  //       }));

  //       this.updatePagination(); // rifreskon paginacionin për ngjyra
  //     },
  //     error: (err) => console.error('Error fetching contracts with overdue info', err)
  //   });
  // }

  // // =================== METODA PËR CHECK ===================
  isOverdue(contract: any): boolean {
    // Kontrollo nëse ka vlerë truthy
    return !!contract?.has_overdue;
  }
  calculateEndDate() {
    if (!this.newContract.start_date || !this.newContract.duration_years) return;

    const start = new Date(this.newContract.start_date);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + Number(this.newContract.duration_years));

    // Format YYYY-MM-DD për input type="date"
    const yyyy = end.getFullYear();
    const mm = ('0' + (end.getMonth() + 1)).slice(-2);
    const dd = ('0' + end.getDate()).slice(-2);

    this.newContract.end_date = `${yyyy}-${mm}-${dd}`;
  }

  // toggleService(service: string, event: any) {
  //   if (event.target.checked) {
  //     this.newContract.included_services.push(service);
  //   } else {
  //     this.newContract.included_services =
  //       this.newContract.included_services.filter((s: string) => s !== service);
  //   }
  // }

  onContractOrgChange() {
    if (this.selectedOrg) {
      if (this.selectedOrg.type === 'company') {
        this.newContract.company_id = this.selectedOrg.company_id;
        this.newContract.subs_id = null;
      } else if (this.selectedOrg.type === 'subs') {
        this.newContract.company_id = this.selectedOrg.company_id;
        this.newContract.subs_id = this.selectedOrg.subs_id;
      }
    } else {
      this.newContract.company_id = null;
      this.newContract.subs_id = null;
    }
  }

  compareOrg(o1: any, o2: any): boolean {
    if (!o1 || !o2) return false;
    if (o1.type !== o2.type) return false;
    return o1.type === 'company'
      ? o1.company_id === o2.company_id
      : o1.subs_id === o2.subs_id;
  }

  async openEditContractModal(contract: any) {
    this.editingContract = true;
    this.editingContractId = contract.contract_id;

    try {
      const res: any = await this.contractService
        .getContractById(contract.contract_id)
        .toPromise();

      if (!res?.success) return;

      const c = res.contract;

      this.newContract = {
        name: c.name,
        description: c.description,
        contract_connection: c.contract_connection,
        price: c.price,
        duration_years: +c.duration_years, // bëj int
        is_payed: c.is_payed,
        contract_type: c.contract_type,

        latitude: c.latitude,
        longitude: c.longitude,
        system_type: c.system_type,
        system_size_kwp: c.system_size_kwp,
        structure_type: c.structure_type,
        included_services: Array.isArray(c.included_services) ? c.included_services : [],
        total_maintenances: c.total_maintenances,

        contact_person: c.contact_person,
        contact_phone: c.contact_phone,
        project_code: c.project_code,

        client_id: c.client_id,
        company_id: c.company_id,
        subs_id: c.subs_id,

        start_date: c.start_date,
        end_date: c.end_date,
        contract_status: c.contract_status
      };

      // SelectedOrg
      this.selectedOrg = null;

      // Për Subsidiary
      if (contract.subs_id) {
        this.selectedOrg = {
          type: 'subs',
          subs_id: contract.subs_id,
          company_id: contract.company_id,
          name: contract.subs_name
        };
      } else if (contract.company_id) {
        // Për Company
        this.selectedOrg = {
          type: 'company',
          company_id: contract.company_id,
          name: contract.company_name
        };
      }
      this.showAddContractModal = true;
      this.updateMaintenanceOptions();

    } catch (err) {
      console.error('Error loading contract:', err);
    }
  }


  openAddContractModal() {
    this.editingContract = false;
    this.editingContractId = null;
    this.resetNewContract();
    this.showAddContractModal = true;

    // ngarko klientët, kompanitë dhe subsidiaries
    this.loadClients();
    this.loadCompanies();
    this.loadSubs();
  }
  // loadClientContracts(): void {
  //   this.contractService.getContractsByClientId(this.clientId).subscribe({
  //     next: (res: any) => {
  //       console.log("res.contracts", res.contracts)
  //       this.clientContracts = res.contracts || [];
  //       this.updateContractPagination();
  //     },
  //     error: (err) => console.error('Error loading client contracts:', err)
  //   });
  // }
  resetNewContract() {
    this.selectedOrg = null;
    this.newContract = {
      name: '',
      description: '',
      client_id: null, // ekstra
      contract_connection: null,
      price: 0,
      duration_years: 1,
      total_maintenances: 2,
      is_payed: false,
      contract_type: null,
      latitude: null,
      longitude: null,
      system_type: null,
      system_size_kwp: null,
      structure_type: null,
      included_services: [],
      contact_person: '',
      contact_phone: '',
      project_code: '',
      company_id: null,
      subs_id: null,
      start_date: '',
      end_date: '',
      contract_status: 1
    };
    this.updateMaintenanceOptions();
  }
  // Në contract.component.ts
  // contract.component.ts
  // Sigurohu që newContract.included_services të jetë gjithmonë array
  prepareIncludedServices() {
    if (!this.newContract.included_services) {
      this.newContract.included_services = [];
      return;
    }

    if (typeof this.newContract.included_services === 'string') {
      try {
        const parsed = JSON.parse(this.newContract.included_services);
        // Në rast se parsed është string (si '"B"'), bëje array
        this.newContract.included_services = Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        console.error('Error parsing included_services:', e);
        // fallback në array bosh
        this.newContract.included_services = [];
      }
    }
  }

  // Toggle funksioni
  toggleService(service: string, event: any) {
    if (!this.newContract.included_services) this.newContract.included_services = [];

    if (event.target.checked) {
      if (!this.newContract.included_services.includes(service)) {
        this.newContract.included_services.push(service);
      }
    } else {
      this.newContract.included_services = this.newContract.included_services.filter((s: string) => s !== service);
    }
  }

  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
  onDurationChange(value: any) {
    this.newContract.duration_years = Number(value);
    this.calculateEndDate();
    this.updateMaintenanceOptions();
  }
  updateMaintenanceOptions() {
    const years = Number(this.newContract.duration_years);

    if (years === 1) {
      this.maintenanceOptions = [1, 2];

      // nëse vlera aktuale nuk është valide → vendos default
      if (!this.maintenanceOptions.includes(this.newContract.total_maintenances)) {
        this.newContract.total_maintenances = 2;
      }
    }
    else if (years === 2) {
      this.maintenanceOptions = [4];
      this.newContract.total_maintenances = 4;
    }
    else if (years === 3) {
      this.maintenanceOptions = [6];
      this.newContract.total_maintenances = 6;
    }
  }


}
