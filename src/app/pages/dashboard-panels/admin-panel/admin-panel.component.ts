import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/authService/auth.service';
import { NotificationService } from '../../../services/notificationService/notification.service';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-panel.component.html',
})
export class AdminPanelComponent {
  @ViewChild('dropdown') dropdownRef!: ElementRef;
  @ViewChild('bell') bellRef!: ElementRef;
  sidebarOpen = false;
  username: any;
  reportsOpen = false;
  systemOpen = false;

  departmentOpen = false;
  directoriesOpen = false;
  projectOpen = false;
  notificationCount: number = 0;
  latestNotifications: any[] = [];
  showDropdown: boolean = false;
  notifications: any[] = [];


  constructor(private authService: AuthService,
    private router: Router,
    private notifService: NotificationService
  ) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.username = user.name;
    // this.role = (user.role || '').toLowerCase();
    this.loadNotifications();


  }
  loadUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.username = user.name;
    } else {
      // Opsionale: ridrejto në login nëse nuk ka user
      this.router.navigate(['/login']);
    }
  }
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
  toggleReports() {
    this.reportsOpen = !this.reportsOpen;
  }
  toggleDepartment() {
    this.departmentOpen = !this.departmentOpen;
  }
  toggleSystem() {
    this.systemOpen = !this.systemOpen;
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
    this.notifService.getAllNotifications().subscribe({
      next: (res: any) => {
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
    event.stopPropagation(); // shumë e rëndësishme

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
