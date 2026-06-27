import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = window.location.hostname === 'localhost' ? 'http://localhost:8000/api' : 'https://attendendence-management-system.onrender.com/api';

  constructor(private http: HttpClient) {}

  login(username: string, password?: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, { username, password });
  }

  private getHeaders(): HttpHeaders {
    const userStr = localStorage.getItem('currentUser');
    let role = 'Unknown';
    if (userStr) {
      role = JSON.parse(userStr).role;
    }
    
    // Pass the mock role header to the backend to bypass standard JWT check for the demo
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'X-Mock-Role': role,
      'Authorization': 'Bearer mock-token-for-bearer-format'
    });
  }

  getEmployees(): Observable<any> {
    return this.http.get(`${this.baseUrl}/employees/`, { headers: this.getHeaders() });
  }

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard/stats`, { headers: this.getHeaders() });
  }



  addEmployee(employeeData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/employees/`, employeeData, { headers: this.getHeaders() });
  }


  uploadAttendanceCard(file: File, hourlyWage: number): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('hourly_wage', hourlyWage.toString());
    
    // We must remove the Content-Type header so the browser can automatically
    // set it to multipart/form-data with the correct boundary
    const headers = this.getHeaders().delete('Content-Type');
    
    return this.http.post(`${this.baseUrl}/ocr/upload-card`, formData, { headers });
  }

  uploadBulkAttendanceSheet(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    const headers = this.getHeaders().delete('Content-Type');
    return this.http.post(`${this.baseUrl}/ocr/upload-bulk-sheet`, formData, { headers });
  }

  saveBulkAttendance(records: any[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/ocr/save-bulk-attendance`, records, { headers: this.getHeaders() });
  }

  getLeaderboard(period: string = 'week'): Observable<any> {
    return this.http.get(`${this.baseUrl}/leaderboard/?period=${period}`, { headers: this.getHeaders() });
  }
}
