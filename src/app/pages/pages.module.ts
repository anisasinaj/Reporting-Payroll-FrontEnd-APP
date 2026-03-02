import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { LoginComponent } from './login/login.component';
import { UsersComponent } from './users/users.component';
import { PagesRoutes } from './pages.routing';
import { AdminPanelComponent } from './dashboard-panels/admin-panel/admin-panel.component';
import { HrPanelComponent } from './dashboard-panels/hr-panel/hr-panel.component';
import { ManagerPanelComponent } from './dashboard-panels/manager-panel/manager-panel.component';
import { EmployeePanelComponent } from './dashboard-panels/employee-panel/employee-panel.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProjectDetailsComponent } from './project-dettails/project-details.component';
import { UserDetailsComponent } from './user-dettails/user-details.component';
import { MonthlyReportComponent } from './monthly-report-dettail/monthly-report.component';
import { AllMonthlyReportComponent } from './all-monthly-report/all-monthly-report.component';
import { ProjectUpdateModalComponent } from './project-update-modal/project-update-modal.component';
import { ProjectDeleteModalComponent } from './project-delete-modal/project-delete-modal.component';
import { ReportsDettailComponent } from './report-detail/reports-dettail.component';

@NgModule({
  declarations: [
    LoginComponent,
    UsersComponent,
    DashboardComponent,
    AdminPanelComponent,
    HrPanelComponent,
    ManagerPanelComponent,
    EmployeePanelComponent,
    ProjectDetailsComponent,
    UserDetailsComponent,
    MonthlyReportComponent,
    AllMonthlyReportComponent,
    ProjectUpdateModalComponent .
     ProjectDeleteModalComponent,
     ReportsDettailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(PagesRoutes)
  ],
  exports: [
    LoginComponent,
    UsersComponent,
    DashboardComponent  // <-- shto këtë nëse e përdor jashtë
  ]
})
export class PagesModule { }
