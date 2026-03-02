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
import { NotificationService } from '../../services/notificationService/notification.service';

@Component({
  selector: 'app-notification',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './notification.component.html',
})
export class NotificationsComponent implements OnInit {

  notifications: any[] = [];
  paginatedNotifications: any[] = [];

  searchText = '';
  currentPage = 1;
  pageSize = 100;
  totalPages = 1;

  role = '';
  currentUserId: any;
  currentUserCompanyId: any;
  currentUserSubsId: any;
  currentUserDepartmentId: any;

  constructor(private notificationService: NotificationService) { }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    this.role = (user.role || '').toLowerCase();
    this.currentUserId = user.user_id;
    this.currentUserCompanyId = user.company_id;
    this.currentUserSubsId = user.subs_id;
    this.currentUserDepartmentId = user.department_id;

    this.loadNotificationsByRole();
  }

  // 🔹 LOAD SIPAS ROLE
  loadNotificationsByRole() {

    // ADMIN → getAll
    if (this.role === 'administrator') {
      this.notificationService.getAllNotifications().subscribe(res => {
        this.setNotifications(res);
      });
      return;
    }

    // GENERAL MANAGER → company
    if (this.role === 'generalmanager') {
      this.notificationService.getNotificationsByCompany(this.currentUserCompanyId)
        .subscribe(res => this.setNotifications(res));
      return;
    }

    // COUNTRY MANAGER → subs
    if (this.role === 'countrymanager') {
      this.notificationService.getNotificationsBySubs(this.currentUserSubsId)
        .subscribe(res => this.setNotifications(res));
      return;
    }

    // CFO / COO → department
    if (['cfo', 'coo'].includes(this.role)) {
      this.notificationService.getNotificationsByDepartment(this.currentUserDepartmentId)
        .subscribe(res => this.setNotifications(res));
      return;
    }

    // DEFAULT → user
    this.notificationService.getNotificationsByUser(this.currentUserId)
      .subscribe(res => this.setNotifications(res));
  }

  setNotifications(res: any) {
    this.notifications = res?.notifications || res || [];
    this.updatePagination();
    this.markCurrentPageAsRead();
  }

  // 🔹 DELETE
  deleteNotification(id: number) {
    if (!confirm('Delete this notification?')) return;

    this.notificationService.deleteNotification(id).subscribe(() => {
      this.notifications = this.notifications.filter(n => n.id !== id);
      this.updatePagination();
    });
  }

  // 🔹 SEARCH + PAGINATION
  updatePagination() {
    let filtered = this.notifications;

    if (this.searchText) {
      const s = this.searchText.toLowerCase();
      filtered = filtered.filter(n =>
        n.title?.toLowerCase().includes(s) ||
        n.description?.toLowerCase().includes(s)
      );
    }

    this.totalPages = Math.ceil(filtered.length / this.pageSize);

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;

    this.paginatedNotifications = filtered.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  canDeleteNotification(notif: any): boolean {
    return (
      notif.user_id === this.currentUserId &&
      !notif.company_id &&
      !notif.subs_id &&
      !notif.department_id
    );
  }

  // markAllAsRead() {
  //   const unreadIds = this.notifications
  //     .filter(n => !n.is_opened)
  //     .map(n => n.id);

  //   if (unreadIds.length === 0) return;

  //   this.notificationService
  //     .markNotificationsAsOpened(unreadIds)
  //     .subscribe(() => {
  //       // update UI pa reload
  //       this.notifications = this.notifications.map(n => ({
  //         ...n,
  //         is_opened: unreadIds.includes(n.id) ? true : n.is_opened
  //       }));

  //       this.updatePagination();
  //     });
  // }

  markCurrentPageAsRead() {
    const unreadIds = this.paginatedNotifications
      .filter(n => !n.is_opened)
      .map(n => n.id);

    if (unreadIds.length === 0) return;

    this.notificationService
      .markNotificationsAsOpened(unreadIds)
      .subscribe(() => {

        // update vetëm ato të faqes aktuale
        this.notifications = this.notifications.map(n =>
          unreadIds.includes(n.id)
            ? { ...n, is_opened: true }
            : n
        );

        this.updatePagination();
      });
  }


}