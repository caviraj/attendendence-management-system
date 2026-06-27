import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-leaves',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leaves.component.html',
  styleUrls: ['./leaves.component.css']
})
export class LeavesComponent {
  leaveReason = '';
  leaveDate = '';
  isApplying = false;
  successMessage = '';

  applyLeave() {
    this.isApplying = true;
    this.successMessage = '';
    
    setTimeout(() => {
      this.isApplying = false;
      this.successMessage = 'Leave request submitted to Supervisor for approval.';
      this.leaveReason = '';
      this.leaveDate = '';
    }, 1500);
  }
}
