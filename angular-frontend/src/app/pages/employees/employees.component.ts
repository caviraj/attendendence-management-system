import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.css']
})
export class EmployeesComponent implements OnInit {
  employees: any[] = [];
  loading = true;
  currentUserRole = '';
  
  // New Employee Form
  showAddForm = false;
    newEmp = {
      name: '',
      role: 'OE Sider',
      shift: 'Day Shift',
      hourly_rate: 80
    };
  isAdding = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      this.currentUserRole = JSON.parse(userStr).role;
    }
    
    this.loadEmployees();
  }

  loadEmployees() {
    this.loading = true;
    this.api.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load employees', err);
        this.loading = false;
      }
    });
  }

  addEmployee() {
    this.isAdding = true;
    this.api.addEmployee(this.newEmp).subscribe({
      next: (res) => {
        this.employees.push(res);
        this.isAdding = false;
        this.showAddForm = false;
        
        // Reset form
        this.newEmp = {
          name: '',
          role: 'OE Sider',
          shift: 'Day Shift',
          hourly_rate: 80
        };
      },
      error: (err) => {
        console.error('Failed to add employee', err);
        this.isAdding = false;
      }
    });
  }

  changeShift(empId: number, newShift: string) {
    if (this.currentUserRole === 'Supervisor' || this.currentUserRole === 'MD / Admin') {
      const emp = this.employees.find(e => e.id === empId);
      if (emp) {
        emp.shift = newShift;
        // In a real app, we would PUT/PATCH this to the backend here.
      }
    }
  }
}
