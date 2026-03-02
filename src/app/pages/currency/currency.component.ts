import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import { CurrencyService } from '../../services/currencyService/currency.service';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { Location } from '@angular/common';
@Component({
  selector: 'app-currency',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './currency.component.html',
})
export class CurrencyComponent {

  currencies: any[] = [];
  paginatedCurrencies: any[] = [];

  loading = false;
  errorMsg = '';
  successMsg = '';

  // Pagination & search
  searchText = '';
  currentPage = 1;
  itemsPerPage = 25;
  totalPages = 1;

  constructor(private currencyService: CurrencyService,
    private location: Location
  ) { }

  ngOnInit() {
    this.loadCurrencies();
  }

  // =============================
  // 🔹 Load all currencies
  // =============================
  loadCurrencies() {
    this.loading = true;
    this.errorMsg = '';

    this.currencyService.getAllCurrencies().subscribe({
      next: (res) => {
        this.currencies = res?.data || res; // Nëse backend dërgon {data:[]}

        this.updatePagination();
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load currencies.';
        this.loading = false;
      }
    });
  }

  // =============================
  // 🔹 Pagination
  // =============================
  updatePagination() {
    const search = this.searchText.toLowerCase();

    const filtered = this.currencies.filter(c =>
      Object.values(c)
        .join(' ')              // kombinon vlerat në një string
        .toLowerCase()
        .includes(search)
    );

    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);

    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedCurrencies = filtered.slice(start, start + this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  // =============================
  // 🔹 Export Excel
  // =============================
  exportExcel(): void {
    const wsData: any[] = [
      ['Currencies'],
      [],
      [
        'Valute',
        'Exchange Rate',
        'Date',
        'Created At',
        'Updated At'
      ]
    ];

    this.currencies.forEach(c => {
      wsData.push([
        c.valute || '',
        c.exchange_rate || '',
        c.date ? new Date(c.date).toISOString().slice(0, 10) : '',
        c.created_at
          ? new Date(c.created_at).toISOString().slice(0, 16).replace('T', ' ')
          : '',
        c.updatedAt
          ? new Date(c.updatedAt).toISOString().slice(0, 16).replace('T', ' ')
          : ''
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Currencies');

    const filename = `Currencies_${new Date().toLocaleDateString('en-GB')}.xlsx`;
    XLSX.writeFile(wb, filename);
  }


  // =============================
  // 🔹 Export PDF (thjeshtë)
  // =============================
  exportPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('Currencies', 14, 15);

    const body = this.currencies.map(c => [
      c.valute || '',
      c.exchange_rate || '',
      c.date ? new Date(c.date).toISOString().slice(0, 10) : '',
      c.created_at
        ? new Date(c.created_at).toISOString().slice(0, 16).replace('T', ' ')
        : '',
      c.updatedAt
        ? new Date(c.updatedAt).toISOString().slice(0, 16).replace('T', ' ')
        : ''
    ]);

    autoTable(doc, {
      startY: 25,
      head: [[
        'Valute',
        'Exchange Rate',
        'Date',
        'Created At',
        'Updated At'
      ]],
      body: body,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [100, 149, 237] }
    });

    doc.save(`Currencies_${new Date().toLocaleDateString('en-GB')}.pdf`);
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}
