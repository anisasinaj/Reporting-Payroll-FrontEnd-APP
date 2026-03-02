import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/authService/auth.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { AdminPanelComponent } from '../dashboard-panels/admin-panel/admin-panel.component';
import { HrPanelComponent } from '../dashboard-panels/hr-panel/hr-panel.component';
import { ManagerPanelComponent } from '../dashboard-panels/manager-panel/manager-panel.component';
import { EmployeePanelComponent } from '../dashboard-panels/employee-panel/employee-panel.component';
import { Router } from '@angular/router';
import { CooPanelComponent } from '../dashboard-panels/coo-panel/coo-panel.component';
import { CfoPanelComponent } from '../dashboard-panels/cfo-panel/cfo-panel.component';
import { GeneralManagerPanelComponent } from '../dashboard-panels/general-manager-panel/general-manager-panel.component';
import { CountryManagerPanelComponent } from '../dashboard-panels/country-manager-panel/country-manager-panel.component';
import { AdmManagerPanelComponent } from '../dashboard-panels/admmanager-panel/admmanager-panel.component';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, ReactiveFormsModule,
    AdminPanelComponent,
    HrPanelComponent,
    ManagerPanelComponent,
    EmployeePanelComponent,
    CooPanelComponent,
    CfoPanelComponent,
    GeneralManagerPanelComponent,
    CountryManagerPanelComponent,
    AdmManagerPanelComponent
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  role: string = '';

  constructor(private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.role = this.authService.getRole();
  }

  isAdmin() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'administrator';
  }

  isHr() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'hr';
  }
  isHrManagment() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'hrmanagement';
  }

  isManager() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'manager';
  }
  isAdmManager() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'admmanager';
  }

  isEmployee() {
    // console.log('User role:', this.role);
    // return this.role?.toLowerCase() === 'employee';
    const role = this.role?.toLowerCase();
    return role === 'employee' || role === 'admemployee';
  }

  isCoo() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'coo';
  }

  isCfo() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'cfo';
  }

  isGeneralManager() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'generalmanager';
  }
  isCountryManager() {
    // console.log('User role:', this.role);
    return this.role?.toLowerCase() === 'countrymanager';
  }

}
