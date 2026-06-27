import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leaderboard.component.html',
  styleUrls: ['./leaderboard.component.css']
})
export class LeaderboardComponent implements OnInit {
  leaderboard: any[] = [];
  period: string = 'week';
  isLoading: boolean = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadLeaderboard();
  }

  loadLeaderboard() {
    this.isLoading = true;
    this.api.getLeaderboard(this.period).subscribe({
      next: (res) => {
        this.leaderboard = res.leaderboard;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load leaderboard', err);
        this.isLoading = false;
      }
    });
  }

  setPeriod(p: string) {
    this.period = p;
    this.loadLeaderboard();
  }
}
