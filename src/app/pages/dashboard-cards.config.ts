import { DashboardCard } from '../pages/dashboard-card.model';

export const DASHBOARD_CARDS_BY_ROLE: Record<string, DashboardCard[]> = {

    administrator: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Company', icon: 'fas fa-building', route: 'company' },
        { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    hr: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Company', icon: 'fas fa-building', route: 'company' },
        { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],
    hrmanagement: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Company', icon: 'fas fa-building', route: 'company' },
        { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    coo: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Raporto', icon: 'fas fa-clipboard-list', route: 'bulk-report' },
        { title: 'Company', icon: 'fas fa-building', route: 'company' },
        { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    cfo: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Raporto', icon: 'fas fa-clipboard-list', route: 'bulk-report' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    countrymanager: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Raporto', icon: 'fas fa-clipboard-list', route: 'bulk-report' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        // { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],
    generalmanager: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Raporto', icon: 'fas fa-clipboard-list', route: 'bulk-report' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        // { title: 'O&M', icon: 'fas fa-file-contract', route: 'contracts' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Monthly Report', icon: 'fas fa-chart-line', route: 'monthlyReportMonths' },
        // { title: 'Monthly Project Report', icon: 'fas fa-chart-line', route: 'monthlyProjectReportMonths' },
        // { title: 'Monthly Timesheet', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' }, { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    manager: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        { title: 'Projects', icon: 'fas fa-tasks', route: 'projects' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],
    admmanager: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'Raporto', icon: 'fas fa-clipboard-list', route: 'bulk-report' },
        { title: 'Employees', icon: 'fas fa-users', route: 'users' },
        // { title: 'Currency', icon: 'fas fa-coins', route: 'currency' },
        // { title: 'Daily Reports', icon: 'fas fa-chart-line', route: 'reports' },
        // { title: 'Clients', icon: 'fas fa-user-tag', route: 'clients' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    employee: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'My Monthly Reports', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ],

    admemployee: [
        // { title: 'My Profile', icon: 'fas fa-user-circle', route: 'myprofile' },
        { title: 'My Monthly Reports', icon: 'fas fa-calendar-check', route: 'monthlyTimesheet' },
        // { title: 'Settings', icon: 'fas fa-cog', route: 'settings' }
    ]
};
