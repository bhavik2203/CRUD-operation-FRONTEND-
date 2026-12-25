import { Dashboard } from './app/dashboard';
import { AuthService } from './app/auth.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { License, LicenseService } from './app/license.service';

const empty = (): License => ({
  license_id: '', software_name: '', software_company: '', license_type: 'Annual',
  assigned_employee: '', department: '', purchase_date: '', expiry_date: '',
  license_cost: null, status: 'Active', description: '',
});

@Component({
  selector: 'app-root',
  imports: [FormsModule, Dashboard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private api = inject(LicenseService);
  licenses = signal<License[]>([]);
  form = signal<License>(empty());
  selected = signal<License | null>(null);
  toDelete = signal<License | null>(null);
  error = signal('');

    auth = inject(AuthService);
  get role() { return localStorage.getItem('role') ?? 'Employee'; }
  get canEdit() { return ['Super Admin', 'Admin', 'Manager'].includes(this.role); }
  get canDelete() { return ['Super Admin', 'Admin'].includes(this.role); }
  username = '';
  password = '';

  constructor() { if (this.auth.loggedIn()) this.load(); }

  login() {
    this.error.set('');
    this.auth.login(this.username, this.password).subscribe({
      next: () => { this.password = ''; this.load(); },
      error: e => this.error.set(e.error?.detail ?? 'Cannot reach the server.'),
    });
  }
    email = '';
  registering = false;
  requestedRole = 'Employee';

  register() {
    this.error.set('');
    this.auth.register(this.username, this.email, this.password, this.requestedRole).subscribe({
      next: () => { this.registering = false; this.login(); },
      error: e => this.error.set(e.status === 0 ? 'Cannot reach the server.'
        : Object.values(e.error).flat().join(' ')),
    });
  }
  
  logout() {
    this.auth.logout();
    this.licenses.set([]);
    this.selected.set(null);
    this.toDelete.set(null);
    this.reset();
  }

  load() {
    this.api.getLicenses().subscribe({
      next: data => this.licenses.set(data),
      error: e => this.fail(e),
    });
  }

  save() {
    const data = { ...this.form(), expiry_date: this.form().expiry_date || null } as License;
    const request = data.id
      ? this.api.updateLicense(data.id, data)
      : this.api.addLicense(data);
    request.subscribe({
      next: () => { this.reset(); this.selected.set(null); this.load(); },
      error: e => this.fail(e),
    });
  }

  edit(l: License) { this.form.set({ ...l }); this.error.set(''); }
  reset() { this.form.set(empty()); this.error.set(''); }

  remove() {
    const id = this.toDelete()!.id!;
    this.api.deleteLicense(id).subscribe({
      next: () => {
        if (this.form().id === id) this.reset();
        this.toDelete.set(null);
        this.selected.set(null);
        this.load();
      },
      error: e => { this.toDelete.set(null); this.fail(e); },
    });
  }
   downloadPdf() {
    const doc = new jsPDF();
    doc.text('License Report', 14, 15);
    autoTable(doc, {
      startY: 22,
      head: [['License ID', 'Software', 'Employee', 'Type', 'Expiry', 'Status']],
      body: this.licenses().map(l => [l.license_id, l.software_name, l.assigned_employee,
        l.license_type, l.expiry_date, l.status]),
    });
    doc.save('licenses.pdf');
  }

  private fail(e: { status: number; error: unknown }) {
    this.error.set(e.status === 0 ? 'Cannot reach the server.' : JSON.stringify(e.error));
  }
}