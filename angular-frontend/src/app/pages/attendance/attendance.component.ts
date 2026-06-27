import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css']
})
export class AttendanceComponent implements OnInit {
  activeTab: 'bulk' = 'bulk';

  // Bulk Upload State
  bulkFile: File | null = null;
  isBulkUploading = false;
  bulkSuccess = false;
  bulkOcrData: any = null;
  employeesList: any[] = [];
  unrecognizedCount = 0;
  isSavingBulk = false;
  ocrFailed = false;

  // Helpers for setting fields for all rows
  commonDate: string = new Date().toISOString().substring(0, 10);
  commonShift: string = 'Day Shift';

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchEmployees();
  }

  fetchEmployees() {
    this.api.getEmployees().subscribe({
      next: (res) => {
        this.employeesList = res;
      },
      error: (err) => {
        console.error('Failed to load employees', err);
      }
    });
  }

  // Bulk Sheet Upload Methods

  onDragOver(event: any) {
    event.preventDefault();
  }

  onBulkFileSelected(event: any) {
    this.bulkFile = event.target.files[0];
  }

  onBulkDrop(event: any) {
    event.preventDefault();
    if (event.dataTransfer.files.length > 0) {
      this.bulkFile = event.dataTransfer.files[0];
    }
  }

  uploadBulkSheet() {
    if (!this.bulkFile) return;
    this.isBulkUploading = true;
    this.bulkSuccess = false;
    this.bulkOcrData = null;
    this.unrecognizedCount = 0;
    this.ocrFailed = false;

    this.api.uploadBulkAttendanceSheet(this.bulkFile).subscribe({
      next: (res) => {
        this.isBulkUploading = false;
        this.bulkSuccess = true;
        this.ocrFailed = !res.raw_text || res.raw_text.trim() === '';
        
        const ocrRecords = res.records || [];
        const mergedRecords: any[] = [];
        
        ocrRecords.forEach((ocrMatch: any) => {
          const empId = ocrMatch.employee_id;
          if (empId) {
            const emp = this.employeesList.find(e => e.id === empId);
            mergedRecords.push({
              employee_id: empId,
              name: emp ? emp.name : ocrMatch.name,
              role: emp ? (emp.role || 'Operator') : 'Operator',
              selectedEmployeeId: empId.toString(),
              hours: ocrMatch.hours,
              shift: ocrMatch.shift || this.commonShift,
              date: res.detected_date || this.commonDate,
              include: true,
              matched: true,
              raw_line: ocrMatch.raw_line
            });
          } else {
            mergedRecords.push({
              employee_id: null,
              name: ocrMatch.name || 'Unknown (Unresolved OCR Line)',
              role: 'Unknown',
              selectedEmployeeId: '',
              hours: ocrMatch.hours,
              shift: ocrMatch.shift || this.commonShift,
              date: res.detected_date || this.commonDate,
              include: false,
              matched: false,
              raw_line: ocrMatch.raw_line
            });
            this.unrecognizedCount++;
          }
        });
        
        this.bulkOcrData = {
          raw_text: res.raw_text,
          photo_url: res.photo_url,
          records: mergedRecords,
          detected_date: res.detected_date || this.commonDate,
          detected_shift: res.detected_shift || this.commonShift
        };

        if (res.detected_date) {
          this.commonDate = res.detected_date;
        }
        if (res.detected_shift) {
          this.commonShift = res.detected_shift;
        }

        // Apply detected values to all records
        this.applyCommonSettings();

        this.bulkFile = null;
      },
      error: (err) => {
        console.error('Failed to process bulk sheet', err);
        this.isBulkUploading = false;
      }
    });
  }

  onEmployeeSelectChange(row: any) {
    if (!row.selectedEmployeeId) {
      row.employee_id = null;
      row.name = 'Unknown (Unresolved OCR Line)';
      row.matched = false;
      this.recalculateUnrecognizedCount();
      return;
    }

    const selectedEmp = this.employeesList.find(e => e.id == row.selectedEmployeeId);
    if (selectedEmp) {
      row.employee_id = selectedEmp.id;
      row.name = selectedEmp.name;
      row.role = selectedEmp.role || 'Operator';
      row.matched = true;
      row.include = true; // Auto check now that it's matched
    }
    this.recalculateUnrecognizedCount();
  }

  recalculateUnrecognizedCount() {
    if (!this.bulkOcrData || !this.bulkOcrData.records) return;
    this.unrecognizedCount = this.bulkOcrData.records.filter((r: any) => !r.employee_id).length;
  }

  applyCommonSettings() {
    if (!this.bulkOcrData || !this.bulkOcrData.records) return;
    this.bulkOcrData.records.forEach((row: any) => {
      row.date = this.commonDate;
      row.shift = this.commonShift;
    });
  }

  saveBulk() {
    if (!this.bulkOcrData || !this.bulkOcrData.records) return;
    
    // Filter rows to include only checked rows that have an employee ID associated
    const payload = this.bulkOcrData.records
      .filter((row: any) => row.include && row.employee_id)
      .map((row: any) => ({
        employee_id: Number(row.employee_id),
        date: row.date,
        shift: row.shift,
        hours_worked: Number(row.hours),
        card_photo_url: this.bulkOcrData.photo_url || '',
        ocr_raw_text: row.raw_line ? `Bulk sheet row: ${row.raw_line}` : 'Bulk Manual Entry'
      }));

    if (payload.length === 0) {
      alert('Please check at least one row with a valid employee associated to save.');
      return;
    }

    this.isSavingBulk = true;
    this.api.saveBulkAttendance(payload).subscribe({
      next: (res) => {
        this.isSavingBulk = false;
        alert(`Successfully saved ${res.saved_count} attendance records to the database!`);
        this.resetBulkState();
      },
      error: (err) => {
        console.error('Failed to save bulk attendance', err);
        this.isSavingBulk = false;
        const errMsg = err.error?.detail?.message || 'Failed to save attendance records';
        alert(errMsg);
      }
    });
  }

  resetBulkState() {
    this.bulkFile = null;
    this.bulkOcrData = null;
    this.bulkSuccess = false;
    this.unrecognizedCount = 0;
    this.ocrFailed = false;
  }
}
