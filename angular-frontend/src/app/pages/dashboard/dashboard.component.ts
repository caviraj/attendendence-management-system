import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  userEmail: string | null = null;
  role: string = 'Loading...';
  loading = true;
  
  stats = {
    total_employees: 0,
    present_today: 0,
    today_leaves_count: 0,
    today_leave_employees: [] as string[]
  };

  constructor(private router: Router, private api: ApiService) {}

  ngOnInit() {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      this.router.navigate(['/login']);
      return;
    }

    const user = JSON.parse(userStr);
    this.userEmail = user.username;
    this.role = user.role;
    
    if (this.role === 'MD / Admin' || this.role === 'Supervisor') {
      this.api.getDashboardStats().subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load stats', err);
          this.loading = false;
        }
      });
    } else {
      this.loading = false;
    }
  }

  logout() {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}
