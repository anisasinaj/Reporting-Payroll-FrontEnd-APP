import { ChangeDetectorRef, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../services/projectService/projects.service';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/userService/users.service';
import { FormsModule, NgForm } from '@angular/forms';
import { ReportService } from '../../services/reportService/report.service';
import { ProjectUpdateModalComponent } from '../project-update-modal/project-update-modal.component';
import { DailyReportService } from '../../services/daily-report/daily-report.service';
import { ProjectReportService } from '../../services/projectReportService/project-report.service';
import { CurrencyService } from '../../services/currencyService/currency.service';
import { ContractService } from '../../services/contractService/contract.service';
import { CompanyService } from '../../services/companyService/company.service';
import { TicketService } from '../../services/ticketService/ticket.service';
import { MaintenanceService } from '../../services/maintenanceService/maintenance.service';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';

@Component({
  selector: 'app-contract-details',
  imports: [CommonModule, RouterModule, FormsModule, RequiredAsteriskDirective],
  templateUrl: './contract-details.component.html',
})

export class ContractDetailComponent implements OnInit {
  @ViewChild('contractForm') contractForm!: NgForm;
  @ViewChild('ticketForm') ticketForm!: NgForm;
  @ViewChild('maintenanceForm') maintenanceForm!: NgForm;

  contract: any;
  countdownContract: string = '';
  role: string | null = '';
  contractId!: number;
  showContractModal = false;
  editingContract = false;
  contractFormData: any = {};
  companies: any[] = [];
  contractTickets: any[] = [];
  loading = false;
  errorMsg = '';
  successMsg = '';
  showTicketModal = false;
  editingTicket = false;
  currentUserId: any;
  ticketFormData: any = {};
  activeTab: string = 'maintenance';
  tickets: any[] = [];
  contractMaintenances: any[] = [];
  showMaintenanceModal = false;
  editingMaintenance = false;
  maintenanceFormData: any = {};
  constructor(
    private route: ActivatedRoute,
    private contractService: ContractService,
    private companyService: CompanyService,
    private ticketService: TicketService,
    private maintenanceService: MaintenanceService,
    private cdr: ChangeDetectorRef,
    private location: Location,
    private router: Router,
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user?.user_id || '';
    // this.companyId = user?.company_id || null;
    this.contractId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.contractId) {
      this.getContractDetails(this.contractId);
      this.loadCompanies();
      this.fetchTickets(this.contractId);
      this.fetchMaintenances(this.contractId);
    }
  }

  // getContractDetails(id: number) {
  //   this.contractService.getContractById(id).subscribe(
  //     (data: any) => {
  //       this.contract = data.contract;
  //       console.log(" this.contract", this.contract)
  //       this.startCountdown();
  //     },
  //     (error) => {
  //       console.error("Error fetching contract details", error);
  //     }
  //   );
  // }
  getContractDetails(id: number) {
    this.contractService.getContractById(id).subscribe(
      (data: any) => {
        this.contract = data.contract;
        console.log('this.contract', this.contract);
        this.startCountdown();
      },
      (error) => {
        if (error.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/']);
        } else {
          console.error('Error fetching contract details', error);
        }
      }
    );
  }


  startCountdown() {
    if (!this.contract?.end_date) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(this.contract.end_date).getTime();
      const distance = end - now;

      if (distance < 0) {
        this.countdownContract = "Expired";
        clearInterval(interval);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

      this.countdownContract = `${days}d ${hours}h ${minutes}m`;
    }, 1000);
  }

  openUpdateContractModal(contract: any) {
    this.editingContract = true;
    this.contractFormData = { ...contract }; // ngarkon të dhënat ekzistuese

    // nëse backend kthen datat me orë → i formatojmë
    this.contractFormData.start_date = this.contractFormData.start_date?.split('T')[0];
    this.contractFormData.end_date = this.contractFormData.end_date?.split('T')[0];

    this.showContractModal = true;
  }
  closeContractModal() {
    this.showContractModal = false;
  }
  saveContract() {
    if (!this.contractForm) return;

    if (this.contractForm.invalid) {
      Object.values(this.contractForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    const payload = { ...this.contractFormData };

    this.contractService.updateContract(this.contract.contract_id, payload)
      .subscribe({
        next: () => {
          this.getContractDetails(this.contract.contract_id);
          this.showContractModal = false;
        },
        error: (err) => {
          console.error("Update error", err);
          alert("Error updating contract!");
        }
      });
  }

  loadCompanies() {
    this.loading = true;

    this.companyService.getAllCompanies().subscribe({
      next: res => {
        this.companies = res?.companies || res;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load companies';
        this.loading = false;
      }
    });
  }
  openAddTicketModal(contractId: number) {
    this.editingTicket = false;
    this.ticketFormData = {
      contract_id: contractId,
      description: '',
      status: 'To Do',
      sla: '',
      resolution_time: null,
      overdue_datetime: null,
      created_by: this.currentUserId
    };
    this.showTicketModal = true;
  }

  // openUpdateTicketModal(ticket: any) {
  //   this.editingTicket = true;
  //   this.ticketFormData = { ...ticket };
  //   this.showTicketModal = true;
  // }
  openUpdateTicketModal(ticket: any) {
    this.editingTicket = true;
    this.ticketFormData = { ...ticket };

    // Për datetime-local, konverto resolved_at
    if (this.ticketFormData.resolved_at) {
      const dt = new Date(this.ticketFormData.resolved_at);
      const year = dt.getFullYear();
      const month = String(dt.getMonth() + 1).padStart(2, '0');
      const day = String(dt.getDate()).padStart(2, '0');
      const hours = String(dt.getHours()).padStart(2, '0');
      const minutes = String(dt.getMinutes()).padStart(2, '0');

      this.ticketFormData.resolved_at = `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    this.showTicketModal = true;
  }


  closeTicketModal() {
    this.showTicketModal = false;
  }

  // kalkulo overdue_datetime
  calculateOverdueDatetime() {
    if (this.ticketFormData.resolution_time && !isNaN(this.ticketFormData.resolution_time)) {
      const now = new Date();
      now.setHours(now.getHours() + Number(this.ticketFormData.resolution_time));

      // Mban orën lokale në format 'YYYY-MM-DDTHH:mm:ss'
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0'); // muaj +1
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      this.ticketFormData.overdue_datetime = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    }
  }

  saveTicket() {
    if (!this.ticketForm) return;

    if (this.ticketForm.invalid) {
      Object.values(this.ticketForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    // Kalkulo overdue_datetime gjithmonë nga resolution_time
    this.calculateOverdueDatetime();

    if (!this.editingTicket) {
      this.ticketFormData.created_by = this.currentUserId;
      this.ticketFormData.status = 'To Do';
    }

    const request = this.editingTicket
      ? this.ticketService.updateTicket(
        this.ticketFormData.ticket_id,
        this.ticketFormData
      )
      : this.ticketService.addTicket(this.ticketFormData);

    request.subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showTicketModal = false;
          this.fetchTickets(this.contractId);
          this.cdr.detectChanges();
        } else {
          alert(res.message || 'Operation failed');
        }
      },
      error: (err) => {
        console.error(err);
        alert('Operation failed. See console for details.');
      }
    });

    console.log()
  }

  // ================== FETCH TICKETS ==================
  fetchTickets(contractId: number) {
    console.log("Fetching tickets for contract:", contractId);
    this.ticketService.getTicketsByContractId(contractId).subscribe({
      next: (res: any) => {
        console.log("Tickets response:", res);
        this.contractTickets = res.tickets || [];
      },
      error: (err) => console.error("Error fetching tickets:", err)
    });
  }

  // ================== FETCH MAINTENANCES ==================
  fetchMaintenances(contractId: number) {
    console.log("Fetching maintenances for contract:", contractId);
    this.maintenanceService.getMaintenancesByContractId(contractId).subscribe({
      next: (res: any) => {
        console.log("Maintenances response:", res);
        this.contractMaintenances = res.maintenances || [];
      },
      error: (err) => console.error("Error fetching maintenances:", err)
    });
  }



  deleteTicket(ticketId: number) {
    if (confirm("Are you sure you want to delete this ticket?")) {
      this.ticketService.deleteTicket(ticketId).subscribe(() => {
        this.fetchTickets(this.contractId);
      });
    }
  }


  // Open update maintenance modal
  openUpdateMaintenanceModal(maintenance: any) {
    this.editingMaintenance = true;
    this.maintenanceFormData = { ...maintenance };

    // Për datetime-local, konverto datat
    ['overdue_date', 'maintenance_date'].forEach(field => {
      if (this.maintenanceFormData[field]) {
        const dt = new Date(this.maintenanceFormData[field]);
        const year = dt.getFullYear();
        const month = String(dt.getMonth() + 1).padStart(2, '0');
        const day = String(dt.getDate()).padStart(2, '0');
        const hours = String(dt.getHours()).padStart(2, '0');
        const minutes = String(dt.getMinutes()).padStart(2, '0');
        this.maintenanceFormData[field] = `${year}-${month}-${day}T${hours}:${minutes}`;
      }
    });

    this.showMaintenanceModal = true;
  }

  // Close modal
  closeMaintenanceModal() {
    this.showMaintenanceModal = false;
  }

  // Save maintenance (update)
  saveMaintenance() {
    if (!this.maintenanceForm) return;

    if (this.maintenanceForm.invalid) {
      Object.values(this.maintenanceForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    const request = this.editingMaintenance
      ? this.maintenanceService.updateMaintenance(
        this.maintenanceFormData.maintenance_id,
        this.maintenanceFormData
      )
      : this.maintenanceService.addMaintenance(this.maintenanceFormData);

    request.subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showMaintenanceModal = false;
          this.fetchMaintenances(this.contractId);
        } else {
          alert(res.message || 'Operation failed');
        }
      },
      error: (err) => {
        console.error(err);
        alert('Operation failed. See console for details.');
      }
    });
  }

  isOverdue(maintenance: any): boolean {
    if (!maintenance.overdue_date) return false;
    const now = new Date();
    const overdue = new Date(maintenance.overdue_date);
    return overdue < now && !maintenance.maintenance_date;
  }

  isTicketOverdue(ticket: any): boolean {
    if (!ticket.overdue_datetime) return false;
    const now = new Date();
    const overdue = new Date(ticket.overdue_datetime);
    return overdue < now && !ticket.resolved_at;
  }

  get totalMaintenance(): number {
    return this.contractMaintenances?.length || 0;
  }

  get maintenanceTodo(): number {
    return this.contractMaintenances?.filter(m => m.status === 'To Do').length || 0;
  }

  get maintenanceDone(): number {
    return this.contractMaintenances?.filter(m => m.status === 'Done').length || 0;
  }
  get totalTickets(): number {
    return this.contractTickets?.length || 0;
  }

  get ticketsTodo(): number {
    return this.contractTickets?.filter(t => t.status === 'To Do').length || 0;
  }

  get ticketsDone(): number {
    return this.contractTickets?.filter(t => t.status === 'Done').length || 0;
  }

  formatIncludedServices(services: any): string {
    if (!services) return '-';

    let arr: string[] = [];

    // Nëse është string JSON
    if (typeof services === 'string') {
      try {
        arr = JSON.parse(services);
      } catch (e) {
        arr = [];
      }
    }
    // Nëse është array direkt
    else if (Array.isArray(services)) {
      arr = services;
    }

    return arr.join(', ');
  }
  goBack() {
    this.router.navigate(['/dashboard/contracts']);
  }

  goForward() {
    window.history.forward();
  }
  copyCoords(lat: number, lng: number) {
    const text = `${lat}, ${lng}`;
    navigator.clipboard.writeText(text).then(() => {
      console.log('Coordinates copied:', text);
    });
  }
}


