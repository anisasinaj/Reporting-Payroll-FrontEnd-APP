import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import { DepartmentService } from '../../services/departmentService/department.service';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { RequiredAsteriskDirective } from '../../shared/required-asterisk.directive';
import { Location } from '@angular/common';
@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, RequiredAsteriskDirective],
  templateUrl: './department.component.html',
})
export class DepartmentComponent {

  departments: any[] = [];
  paginatedDepartments: any[] = [];

  loading = false;
  errorMsg = '';
  successMsg = '';
  role: string = '';
  userRole: string = ''
  currentUserId: any;
  currentUserRole: string = '';
  searchText = '';
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  showAddModal = false;
  showEditModal = false;
  showViewModal = false;

  newDepartment = {
    name: '',
    description: ''
  };

  editingDepartment: any = {};
  viewingDepartment: any = {};

  constructor(private departmentService: DepartmentService, private router: Router,
    private location: Location
  ) { }

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.role = (user.role || '').toLowerCase();
    this.userRole = (user.role || '').toLowerCase();
    this.currentUserRole = user?.role || '';
    this.currentUserId = user?.user_id || '';
    this.loadDepartments();
  }

  // ============================
  // Load Departments
  // ============================
  loadDepartments() {
    this.loading = true;
    this.departmentService.getAllDepartments().subscribe({
      next: res => {
        this.departments = res?.departments || res;
        this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load departments';
        this.loading = false;
      }
    });
  }

  // ============================
  // Add Department
  // ============================
  addDepartment() {
    this.departmentService.addDepartment(this.newDepartment).subscribe({
      next: () => {
        this.successMsg = 'Department added successfully';
        this.showAddModal = false;
        this.newDepartment = { name: '', description: '' };
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Failed to add department'
    });
  }

  // ============================
  // Edit Department
  // ============================
  openEditModal(d: any) {
    this.editingDepartment = { ...d };
    this.showEditModal = true;
  }

  updateDepartment() {
    this.departmentService.updateDepartment(this.editingDepartment.department_id, this.editingDepartment).subscribe({
      next: () => {
        this.successMsg = 'Department updated';
        this.showEditModal = false;
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Update failed'
    });
  }

  // ============================
  // Delete Department
  // ============================
  deleteDepartment(id: number) {
    if (!confirm('Are you sure to delete this department?')) return;

    this.departmentService.deleteDepartment(id).subscribe({
      next: () => {
        this.successMsg = 'Department deleted';
        this.loadDepartments();
      },
      error: () => this.errorMsg = 'Delete failed'
    });
  }

  // ============================
  // Pagination
  // ============================
  updatePagination() {
    const search = this.searchText.toLowerCase();
    const filtered = this.departments.filter(d =>
      Object.values(d)
        .join(" ")
        .toLowerCase()
        .includes(search)
    );

    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedDepartments = filtered.slice(start, start + this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // ============================
  // Export Excel
  // ============================
  exportExcel(): void {
    const wsData: any[] = [
      ['Departments'],
      [],
      [
        'Name',
        'Employees',
        'Description'
      ]
    ];

    this.departments.forEach(d => {
      wsData.push([
        d.name || '',
        d.total_users || 0,
        d.description || ''
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Departments');

    const filename = `Departments_${new Date().toLocaleDateString('en-GB')}.xlsx`;
    XLSX.writeFile(wb, filename);
  }


  // ============================
  // Export PDF
  // ============================
  exportPDF(): void {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('Departments', 14, 15);

    const body = this.departments.map(d => [
      d.name || '',
      d.total_users || 0,
      d.description || ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'Name',
        'Employees',
        'Description'
      ]],
      body: body,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [100, 149, 237] }
    });

    doc.save(`Departments_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
