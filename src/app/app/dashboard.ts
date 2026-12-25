import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KeyValuePipe } from '@angular/common';

type Stats = {
  cards: Record<string, number>;
  departments: { department: string; count: number }[];
  upcoming: { license_id: string; software_name: string; expiry_date: string }[];
};

@Component({
  selector: 'app-dashboard',
  imports: [KeyValuePipe],
  template: `
    <h2 class="h5">Dashboard</h2>
    @if (error()) { <div class="alert alert-warning">Could not load the dashboard.</div> }
    @if (stats(); as s) {
      <div class="row g-3 mb-3">
        @for (c of s.cards | keyvalue: keep; track c.key) {
          <div class="col-6 col-md-3"><div class="card card-body h-100">
            <small class="text-muted">{{ c.key }}</small><div class="h3 m-0">{{ c.value }}</div>
          </div></div>
        }
      </div>
      <div class="row g-3 mb-4">
        <div class="col-md-6"><div class="card card-body h-100">
          <h3 class="h6">Licenses by department</h3>
          @for (d of s.departments; track d.department) {
            <small>{{ d.department }} ({{ d.count }})</small>
            <div class="progress mb-2"><div class="progress-bar"
              [style.width.%]="100 * d.count / s.cards['Total licenses']"></div></div>
          }
        </div></div>
        <div class="col-md-6"><div class="card card-body h-100">
          <h3 class="h6">Upcoming expirations</h3>
          @for (l of s.upcoming; track l.license_id) {
            <div>{{ l.license_id }} · {{ l.software_name }} · {{ l.expiry_date }}</div>
          } @empty { <div>None in the next 30 days.</div> }
        </div></div>
      </div>
    }`,
})
export class Dashboard {
  stats = signal<Stats | null>(null);
  error = signal(false);
  keep = () => 0;

  constructor() {
    inject(HttpClient).get<Stats>('http://127.0.0.1:8000/api/dashboard/').subscribe({
      next: s => this.stats.set(s),
      error: () => this.error.set(true),
    });
  }
}
