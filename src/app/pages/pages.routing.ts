import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { UsersComponent } from './users/users.component';
import { RoleGuard } from '../guards/role.guard';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProjectsComponent } from './projects/projects.component';
import { ReportsComponent } from './reports/reports.component';
import { SettingsComponent } from './settings/settings.component';
import { ProjectDetailsComponent } from './project-dettails/project-details.component';
import { UserDetailsComponent } from './user-dettails/user-details.component';
import { MonthlyReportComponent } from './monthly-report-dettail/monthly-report.component';
import { AllMonthlyReportComponent } from './all-monthly-report/all-monthly-report.component';
import { ProjectUpdateModalComponent } from './project-update-modal/project-update-modal.component';
import { ProjectDeleteModalComponent } from './project-delete-modal/project-delete-modal.component';
import { ReportsDettailComponent } from './report-detail/reports-dettail.component';
import { MonthlyTimesheetComponent } from './monthly-timesheet/monthly-timesheet.component';
import { MonthlyTimesheetDettailComponent } from './monthly-timesheet-dettail/monthly-timesheet-dettail.component';
import { AllMonthlyProjectReportComponent } from './all-monthly-project-report/all-monthly-project-report.component';
import { MonthlyProjectReportComponent } from './monthly-project-report-dettail/monthly-project-report.component';
import { CurrencyService } from '../services/currencyService/currency.service';
import { CurrencyComponent } from './currency/currency.component';
import { CompanyComponent } from './company/company.component';
import { CompanyDettailComponent } from './company-dettail/company-dettail.component';
import { DepartmentComponent } from './department/department.component';
import { DepartmentDettailComponent } from './department-dettail/department-dettail.component';
import { ContractComponent } from './contract/contract.component';
import { ContractDetailComponent } from './contract-dettail/contract-details.component';
import { ReportsEmployeeDettailComponent } from './report-employee-dettail/reports-employee-dettail.component';
import { ProjectReportsDettailComponent } from './project-report-dettail/project-reports-dettail.component';
import { YearlyProjectReportComponent } from './yearly-project-report/yearly-project-report.component';
import { MonthlyReportMonthsComponent } from './monthly-report/monthly-report.component';
import { MonthlyPrjectReportMonthsComponent } from './monthly-project-report/monthly-project-report.component';
import { SubsidiaryDettailComponent } from './subsidiary-detail/subsidiary-dettail.component';
import { MyProfileComponent } from './myprofile/myprofile.component';
import { ClientComponent } from './client/client.component';
import { ClientDetailsComponent } from './client-dettails/client-details.component';
import { ForceChangePasswordGuard } from '../guards/force-change-password.guard';
import { DashboardCardsComponent } from './dashboard-cards/dashboard-cards.component';
import { BulkReportComponent } from './bulk-report/bulk-report.component';
import { ProcessDetailsComponent } from './process-dettails/process-details.component';
import { ProcessReportsDettailComponent } from './process-report-dettail/process-reports-dettail.component';
import { AuditLogsComponent } from './auditLogs/auditLogs.component';
import { NotificationsComponent } from './notification/notification.component';
import { SendNotificationComponent } from './send-notification/send-notification.component';

export const PagesRoutes: Routes = [
  { path: 'login', component: LoginComponent },

  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [RoleGuard],
    data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admemployee', 'admmanager',] },
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'home'
      },
      {
        path: 'home',
        component: DashboardCardsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: {
          allowedRoles: [
            'administrator',
            'hr',
            'manager',
            'admmanager',
            'employee',
            'hrmanagement',
            'coo',
            'cfo',
            'generalmanager',
            'countrymanager',
            'admemployee'
          ]
        }
      },
      {
        path: 'myprofile',
        component: MyProfileComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admmanager', 'admemployee'] }
      },
      {
        path: 'users',
        component: UsersComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admmanager', 'admemployee'] }
      },
      {
        path: 'users/:id',
        component: UserDetailsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admemployee', 'admmanager'] }
      },
      {
        path: 'clients',
        component: ClientComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'countrymanager', 'admmanager'] }
      },
      {
        path: 'client/:id',
        component: ClientDetailsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'countrymanager', 'admmanager'] }
      },
      {
        path: 'projects',
        component: ProjectsComponent, // vendos komponentin për Projects
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager', 'admemployee'] }
      },
      {
        path: 'dashboard/projects/delete/:id',
        loadComponent: () =>
          import('../pages/project-delete-modal/project-delete-modal.component').then(m => m.ProjectDeleteModalComponent),
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager', 'admemployee'] }
      },
      {
        path: 'dashboard/projects/update/:id',
        loadComponent: () =>
          import('../pages/project-update-modal/project-update-modal.component').then(m => m.ProjectUpdateModalComponent),
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager', 'admemployee'] }
      },
      {
        path: 'projects/:id',
        component: ProjectDetailsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager'] }
      },
      {
        path: 'contracts',
        component: ContractComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager',] }
      },
      {
        path: 'contracts/:id',
        component: ContractDetailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager'] }
      },
      {
        path: 'reports',
        component: ReportsComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admemployee'] }
      },
      {
        path: 'reportdettail',
        component: ReportsDettailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admemployee'] }
      },
      {
        path: 'projectreportdettail',
        component: ProjectReportsDettailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'countrymanager', 'generalmanager', 'admemployee'] }
      },
      {
        path: 'employee-reports',
        component: ReportsEmployeeDettailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'countrymanager', 'generalmanager', 'admemployee'] }
      },
      {
        path: 'monthlyReport/:id',
        component: MonthlyReportComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'manager'] }
      },
      {
        path: 'monthlyReport',
        component: AllMonthlyReportComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager',] }
      },
      {
        path: 'monthlyReportMonths',
        component: MonthlyReportMonthsComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'manager'] }
      },
      {
        path: 'monthlyProjectReport',
        component: AllMonthlyProjectReportComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'manager','countrymanager'] }
      },
      {
        path: 'monthlyProjectReportMonths',
        component: MonthlyPrjectReportMonthsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'manager'] }
      },
      {
        path: 'monthlyProjectReport/:id',
        component: MonthlyProjectReportComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'admmanager', 'manager','countrymanager'] }
      },
      {
        path: 'yearlyProjectReport',
        component: YearlyProjectReportComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'hrmanagement', 'generalmanager', 'countrymanager'] }
      },
      {
        path: 'monthlyTimesheet',
        component: MonthlyTimesheetComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'employee', 'countrymanager', 'admemployee'] }

      },
      {
        path: 'monthly-timesheet-detail',
        component: MonthlyTimesheetDettailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager'] }
      },
      {
        path: 'currency',
        component: CurrencyComponent, // vendos komponentin për Settings
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager'] }
      },
      {
        path: 'company',
        component: CompanyComponent, // vendos komponentin për Settings
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo',] }
      },
      {
        path: 'companydettail/:id',
        component: CompanyDettailComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo',] }
      },
      {
        path: 'department',
        component: DepartmentComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo'] }
      },
      {
        path: 'departmentdettail/:id',
        component: DepartmentDettailComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo'] }
      },
      {
        path: 'settings',
        component: SettingsComponent, // vendos komponentin për Settings
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admemployee',] }
      },
      {
        path: 'subsdettail/:id',
        component: SubsidiaryDettailComponent, // vendos komponentin për Reports
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'hrmanagement', 'coo', 'generalmanager', 'countrymanager'] }
      },
      {
        path: 'bulk-report',
        component: BulkReportComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['coo', 'cfo', 'generalmanager', 'countrymanager', 'admmanager',] }
      },
      {
        path: 'process/:id',
        component: ProcessDetailsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admmanager', 'admemployee'] }
      },
       {
        path: 'processreportdettail',
        component: ProcessReportsDettailComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'admmanager',  'hrmanagement', 'countrymanager', 'generalmanager'] }
      },
       {
        path: 'logs',
        component: AuditLogsComponent, // vendos komponentin për Settings
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr',  'hrmanagement', 'coo', ] }
      },
       {
        path: 'notifications',
        component: NotificationsComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr', 'manager', 'employee', 'hrmanagement', 'coo', 'cfo', 'generalmanager', 'countrymanager', 'admmanager', 'admemployee'] }
      },
      {
        path: 'send-notifications',
        component: SendNotificationComponent,
        canActivate: [RoleGuard, ForceChangePasswordGuard],
        data: { allowedRoles: ['administrator', 'hr'] }
      },
      {
        path: '',
        redirectTo: 'users',
        pathMatch: 'full'
      }
    ]
  },

  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
