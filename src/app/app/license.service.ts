import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface License {
  id?: number;
  license_id: string;
  software_name: string;
  software_company: string;
  license_type: string;
  assigned_employee: string;
  department: string;
  purchase_date: string;
  expiry_date: string;
  license_cost: number | null;
  status: string;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class LicenseService {
  private apiUrl = 'http://127.0.0.1:8000/api/licenses/';

  constructor(private http: HttpClient) {}

  getLicenses() {
    return this.http.get<License[]>(this.apiUrl);
  }

  getLicense(id: number) {
    return this.http.get<License>(`${this.apiUrl}${id}/`);
  }

  addLicense(license: License) {
    return this.http.post<License>(this.apiUrl, license);
  }

  updateLicense(id: number, license: License) {
    return this.http.put<License>(`${this.apiUrl}${id}/`, license);
  }

  deleteLicense(id: number) {
    return this.http.delete(`${this.apiUrl}${id}/`);
  }
}