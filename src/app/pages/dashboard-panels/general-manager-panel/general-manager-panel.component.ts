import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/authService/auth.service';
import { NotificationService } from '../../../services/notificationService/notification.service';

@Component({
  selector: 'app-general-manager-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './general-manager-panel.component.html',
})
export class GeneralManagerPanelComponent {
  @ViewChild('dropdown') dropdownRef!: ElementRef;
  @ViewChild('bell') bellRef!: ElementRef;
  sidebarOpen = false;
  username: any;
  reportsOpen = false;
  departmentOpen = false;
  directoriesOpen = false;
  projectOpen = false;
  notificationCount: number = 0;
  latestNotifications: any[] = [];
  showDropdown: boolean = false;
  notifications: any[] = [];
  company_id: any;
  systemOpen = false;
  constructor(private authService: AuthService,
    private router: Router,
    private notifService: NotificationService

  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.username = user.name;
    this.company_id = user?.company_id || null;

    // this.role = (user.role || '').toLowerCase();
    this.loadNotifications();
  }
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
  toggleReports() {
    this.reportsOpen = !this.reportsOpen;
  }
  toggleSystem() {
    this.systemOpen = !this.systemOpen;
  }
  toggleDepartment() {
    this.departmentOpen = !this.departmentOpen;
  }

  logout() {
    // Fshi token-in nga localStorage
    localStorage.removeItem('authToken');
    // Opsional: fshi edhe user info
    localStorage.removeItem('user');

    // Ridrejto te login
    this.router.navigate(['/login']);
  }

  loadNotifications() {
    this.notifService.getNotificationsByCompany(this.company_id).subscribe({
      next: (res: any) => {
        console.log("res", res);

        // Merr 4 të fundit ose më pak
        this.latestNotifications = (res.notifications || [])
          .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 4);

        this.notificationCount = Number(res.count_unopened) || 0;
      },
      error: (err) => {
        console.error(err);
        this.notificationCount = 0;
        this.latestNotifications = [];
      }
    });
  }

  toggleNotifications(event: MouseEvent) {
    event.stopPropagation();
    this.showDropdown = !this.showDropdown;

    if (this.showDropdown) {
      // merr 4 të fundit
      const lastNotifications = this.latestNotifications
        .filter(n => !n.is_opened) // vetëm të paprekitura
        .slice(0, 4);
      console.log("lastNotifications", lastNotifications)
      if (lastNotifications.length) {
        const ids = lastNotifications.map(n => n.id);
        console.log("ids", ids)
        this.notifService.markNotificationsAsOpened(ids)
          .subscribe({
            next: (res) => {
              console.log(res.message);
              // përditëso frontend për të reflektuar statusin
              this.latestNotifications.forEach(n => {
                if (ids.includes(n.id)) n.is_opened = true;
              });
            },
            error: (err) => console.error('Error marking notifications:', err)
          });
      }

    }
    this.loadNotifications();
  }

  goToNotifications() {
    this.router.navigate(['/dashboard/notifications']);
    this.showDropdown = false;
  }
  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    if (!this.showDropdown) return;

    const clickedInsideDropdown =
      this.dropdownRef?.nativeElement.contains(event.target);

    const clickedBell =
      this.bellRef?.nativeElement.contains(event.target);

    if (!clickedInsideDropdown && !clickedBell) {
      this.showDropdown = false;
    }
  }
}
