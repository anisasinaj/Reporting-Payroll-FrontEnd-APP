import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../services/clientService/client.service';
import { ContractService } from '../../services/contractService/contract.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { CompanyService } from '../../services/companyService/company.service';
import { DepartmentService } from '../../services/departmentService/department.service';
import { SubsService } from '../../services/subsService/subs.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';

@Component({
  selector: 'app-client-details',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './client-details.component.html',
})
export class ClientDetailsComponent implements OnInit {
  clientId!: number;
  client: any = {};
  clientContracts: any[] = [];
  activeTab: string = 'contracts'; // default tab
  role: string = '';
  currentUserId: any;
  // Pagination & search
  searchContractTerm: string = '';
  currentContractPage: number = 1;
  contractsPerPage: number = 10;
  totalContractPages: number = 1;
  paginatedContracts: any[] = [];
  showAddContractModal: boolean = false;
  editingContract: boolean = false;
  editingContractId: number | null = null;
  selectedOrg: any = null;
  clients: any[] = []
  companies: any[] = [];
  loading = false;
  subsidiaries: any[] = [];
  errorMsg = '';
  maintenanceOptions: number[] = [];
  newContract: any = {
    name: '',
    description: '',
    contract_connection: null,
    price: 0,
    duration_years: 1,
    is_payed: false,
    contract_type: null,
    total_maintenances: 2,
    // 🆕 FUSHAT E REJA
    latitude: null,
    longitude: null,
    system_type: null,
    system_size_kwp: null,
    structure_type: null,
    included_services: [],
    contact_person: '',
    contact_phone: '',
    project_code: '',

    client_id: 0,
    company_id: null,
    subs_id: null,
    start_date: '',
    end_date: '',
    contract_status: 1
  };

  constructor(
    private route: ActivatedRoute,
    private clientService: ClientService,
    private contractService: ContractService,
    private router: Router,
    private companyService: CompanyService,
    private departmentService: DepartmentService,
    private subsService: SubsService,
    private location: Location
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.clientId = Number(this.route.snapshot.paramMap.get('id'));
    this.role = localStorage.getItem('role') || '';
    this.currentUserId = user?.user_id || '';
    this.loadClientDetails();
    this.loadClientContracts();
    this.loadCompanies(); // të gjithë
    this.loadSubs();      // të gjithë
    this.loadClients();
    this.updateMaintenanceOptions();

  }

  // 🔹 Merr detajet e klientit dhe kontratat
  // 🔹 Merr detajet e klientit
  loadClientDetails(): void {
    this.clientService.getClientById(this.clientId).subscribe({
      next: (res: any) => {
        this.client = res.client;
      },
      error: (err) => console.error('Error loading client details:', err)
    });
  }

  // 🔹 Merr kontratat e klientit
  loadClientContracts(): void {
    this.contractService.getContractsByClientId(this.clientId).subscribe({
      next: (res: any) => {
        console.log("res.contracts", res.contracts)
        this.clientContracts = res.contracts || [];
        this.updateContractPagination();
      },
      error: (err) => console.error('Error loading client contracts:', err)
    });
  }

  // 🔹 Filter + pagination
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

  updateContractPagination() {
    const filtered = this.filteredContracts;
    this.totalContractPages = Math.ceil(filtered.length / this.contractsPerPage);
    if (this.currentContractPage > this.totalContractPages) this.currentContractPage = 1;
    const start = (this.currentContractPage - 1) * this.contractsPerPage;
    const end = start + this.contractsPerPage;
    this.paginatedContracts = filtered.slice(start, end);
  }

  goToContractPage(page: number) {
    if (page < 1 || page > this.totalContractPages) return;
    this.currentContractPage = page;
    this.updateContractPagination();
  }

  // 🔹 Veprimet
  viewContract(contractId: number) {
    this.router.navigate([`/dashboard/contracts/${contractId}`]);
  }

  // openEditContractModal(contract: any) {
  //   this.editingContract = true;
  //   this.editingContractId = contract.contract_id;
  //   let services: string[] = [];

  //   if (contract.included_services) {
  //     if (Array.isArray(contract.included_services)) {
  //       services = contract.included_services;
  //     } else {
  //       try {
  //         services = JSON.parse(contract.included_services);
  //       } catch (e) {
  //         services = [];
  //       }
  //     }
  //   }

  //   this.newContract = {
  //     name: contract.name,
  //     description: contract.description,
  //     contract_connection: contract.contract_connection,
  //     price: contract.price,
  //     duration_years: contract.duration_years,
  //     is_payed: contract.is_payed,
  //     contract_type: contract.contract_type,

  //     // 🆕 fushat e reja (EDIT MODE)
  //     latitude: contract.latitude,
  //     longitude: contract.longitude,
  //     system_type: contract.system_type,
  //     system_size_kwp: contract.system_size_kwp,
  //     structure_type: contract.structure_type,
  //     contact_person: contract.contact_person,
  //     contact_phone: contract.contact_phone,
  //     project_code: contract.project_code,
  //     included_services: services,
  //     client_id: contract.client_id,
  //     company_id: contract.company_id,
  //     subs_id: contract.subs_id,
  //     start_date: contract.start_date,
  //     end_date: contract.end_date,
  //     contract_status: contract.contract_status
  //   };

  //   console.log('ORG', this.selectedOrg);
  //   console.log('SERVICES', this.newContract.included_services);
  //   this.showAddContractModal = true;
  //   console.log("this.newContract", this.newContract)
  // }

  async openEditContractModal(contract: any) {
    this.editingContract = true;
    this.editingContractId = contract.contract_id;
    this.showAddContractModal = false; // reset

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
        price: Number(c.price),
        duration_years: Number(c.duration_years),
        is_payed: c.is_payed,
        contract_type: c.contract_type,
        total_maintenances: c.total_maintenances,

        latitude: c.latitude,
        longitude: c.longitude,
        system_type: c.system_type,
        system_size_kwp: c.system_size_kwp,
        structure_type: c.structure_type,

        included_services: Array.isArray(c.included_services)
          ? c.included_services
          : c.included_services
            ? JSON.parse(c.included_services)
            : [],

        contact_person: c.contact_person,
        contact_phone: c.contact_phone,
        project_code: c.project_code,

        client_id: c.client_id,
        company_id: c.company_id,
        subs_id: c.subs_id,

        start_date: c.start_date?.split('T')[0],
        end_date: c.end_date?.split('T')[0],
        contract_status: c.contract_status
      };

      if (c.subs_id) {
        this.selectedOrg = {
          type: 'subs',
          subs_id: c.subs_id,
          company_id: c.company_id,
          name: c.subs_name
        };
      } else if (c.company_id) {
        this.selectedOrg = {
          type: 'company',
          company_id: c.company_id,
          name: c.company_name
        };
      }
      this.updateMaintenanceOptions();

      this.showAddContractModal = true;
    } catch (err) {
      console.error(err);
    }
  }


  openAddContractModal() {
    this.editingContract = false;
    this.editingContractId = null;
    this.resetNewContract();
    this.showAddContractModal = true;
  }

  deleteContract(contractId: number) {
    if (!confirm('Are you sure you want to delete this contract?')) return;
    this.contractService.deleteContract(contractId).subscribe({
      next: () => {
        this.clientContracts = this.clientContracts.filter(c => c.contract_id !== contractId);
        this.updateContractPagination();
      },
      error: (err) => {
        console.error('Failed to delete contract:', err);
        alert('Failed to delete contract.');
      }
    });
  }

  // 🔹 Eksporto kontratat në Excel
  exportContractsExcel() {
    const wsData: any[] = [
      ['Client Contracts'],
      ['Client Name', this.client?.name || ''],
      [],
      ['ID', 'Name', 'Type', 'Connection', 'System Type', 'System Size (kWp)',
        'Structure', 'Services', 'Contact Person', 'Phone', 'Project Code',
        'Price', 'Duration (Years)', 'Start Date', 'End Date']
    ];

    this.clientContracts.forEach(c => {
      wsData.push([
        c.contract_id,
        c.name,
        c.contract_type,
        c.contract_connection,

        // 🆕
        c.system_type,
        c.system_size_kwp,
        c.structure_type,
        c.included_services,
        c.contact_person,
        c.contact_phone,
        c.project_code,

        c.price,
        c.duration_years,
        c.start_date,
        c.end_date
      ]);
    });


    const worksheet = XLSX.utils.aoa_to_sheet(wsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contracts');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `Contracts_${this.client?.name || 'client'}.xlsx`);
  }

  // Thirr për llogaritjen e end_date bazuar në start_date + duration_years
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

  // Thirr backend për të shtuar kontratën
  saveContract() {
    this.newContract.duration_years = Number(this.newContract.duration_years);

    this.newContract.client_id = this.clientId;
    // this.newContract.company_id = this.client?.company?.company_id || 0;
    this.newContract.subs_id = this.client?.subs?.subs_id || null;
    this.newContract.created_from = this.currentUserId;

    // Frontend required check
    if (
      !this.newContract.name ||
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

        this.updateContractPagination();
        this.closeContractModal();
      },
      error: (err) => {
        console.error('Backend error:', err);
        alert(this.extractBackendErrors(err));
      }
    });
  }
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Simple message
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Object errors
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) {
        msg += err.error.errors[key] + '\n';
      }
    }

    // 3️⃣ Array errors
    if (Array.isArray(err.error?.errors)) {
      err.error.errors.forEach((e: any) => msg += e + '\n');
    }

    // 4️⃣ String error
    if (typeof err.error === 'string') {
      msg += err.error + '\n';
    }

    // 5️⃣ Fallback
    if (!msg.trim()) {
      msg = 'Failed to save contract.';
    }

    return msg.trim();
  }

  closeContractModal() {
    this.showAddContractModal = false;
    this.editingContract = false;
    this.editingContractId = null;
    this.resetNewContract();
  }

  // Reset form pas shtimit
  resetNewContract() {
    this.selectedOrg = null;
    this.newContract = {
      name: '',
      description: '',
      contract_connection: null,
      price: 0,
      duration_years: 1,
      is_payed: false,
      contract_type: null,
      total_maintenances: 2,

      // 🆕 reset fushat e reja
      latitude: null,
      longitude: null,
      system_type: null,
      system_size_kwp: null,
      structure_type: null,
      included_services: [],
      contact_person: '',
      contact_phone: '',
      project_code: '',

      client_id: 0,
      company_id: null,
      subs_id: null,
      start_date: '',
      end_date: '',
      contract_status: 1
    };

    this.updateMaintenanceOptions();

  }

  cancelAddContract() {
    this.showAddContractModal = false;
    this.resetNewContract();
  }
  toggleService(service: string, event: any) {
    if (event.target.checked) {
      this.newContract.included_services.push(service);
    } else {
      this.newContract.included_services =
        this.newContract.included_services.filter((s: string) => s !== service);
    }
  }
  onContractOrgChange() {
    if (this.selectedOrg) {

      if (this.selectedOrg.type === 'company') {
        this.newContract.company_id = this.selectedOrg.company_id;
        this.newContract.subs_id = null;
      }
      else if (this.selectedOrg.type === 'subs') {
        this.newContract.company_id = this.selectedOrg.company_id;
        this.newContract.subs_id = this.selectedOrg.subs_id;
      }

    } else {
      this.newContract.company_id = null;
      this.newContract.subs_id = null;
    }
  }
  // compareOrg(o1: any, o2: any): boolean {
  //   if (!o1 || !o2) return false;

  //   if (o1.type !== o2.type) return false;

  //   return o1.type === 'company'
  //     ? o1.company_id === o2.company_id
  //     : o1.subs_id === o2.subs_id;
  // }
  compareOrg = (o1: any, o2: any): boolean => {
    if (!o1 || !o2) return false;

    if (o1.type !== o2.type) return false;

    if (o1.type === 'company') {
      return o1.company_id === o2.company_id;
    }

    if (o1.type === 'subs') {
      return o1.subs_id === o2.subs_id;
    }

    return false;
  };

  loadClients() {
    this.clientService.getAllClients().subscribe((res: any) => {
      this.clients = res.clients || [];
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
        // this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load companies';
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard/clients']);
  }

  goForward() {
    window.history.forward();
  }

  updateMaintenanceOptions() {
    const years = Number(this.newContract.duration_years);

    if (years === 1) {
      this.maintenanceOptions = [1, 2];
      this.newContract.total_maintenances = 2; // default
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
