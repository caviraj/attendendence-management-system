import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(private router: Router, private api: ApiService) {}

  async onLogin() {
    this.loading = true;
    this.errorMessage = '';
    
    this.api.login(this.username, this.password).subscribe({
      next: (res: any) => {
        // Successful login
        localStorage.setItem('currentUser', JSON.stringify({
          username: res.name,
          role: res.role,
          shift: res.shift,
          token: res.token,
          user_id: res.user_id
        }));
        this.router.navigate(['/dashboard']);
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.detail || 'Invalid Username or Employee not found';
        this.loading = false;
      }
    });
  }
}
