import { Component,Input,inject,OnDestroy,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../../app/auth/service/auth';

export interface DowntimeRecord {
  id:           number;
  machine_name: string;
  start_time:   string;
  end_time:     string;
  duration:     number;
  alarm_type:   string | null;
  alarm_code:   string | null;
  alarm_id?: number;
}

@Component({
  selector: 'app-downtime',
  imports: [CommonModule, FormsModule],
  templateUrl: './downtime.html',
  styleUrl: './downtime.css',
  standalone:true,
})

export class Downtime {

  private auth = inject(Auth);
  private cdRef = inject(ChangeDetectorRef);

  showPopup = false;
  isClosing = false;
  isToastClosing = false;
  selectedDowntime: DowntimeRecord | null = null;
  successMsg = '';
  errorMsg: string = '';
  toastTimer: any=null;

  @Input() data: DowntimeRecord[] = [];

  onEdit(row: DowntimeRecord) {
    this.selectedDowntime = { ...row }; // copy row
    this.showPopup = true;
  }

  formatTime(time: string): string {
    if (!time) return '-';
    return time.substring(0, 5);
  }

  closePopup() {
    this.isClosing = true;        // ← trigger close animation
    this.cdRef.detectChanges();

    setTimeout(() => {            // ← wait for animation to finish
      this.showPopup = false;
      this.isClosing = false;
      this.selectedDowntime = null;
      this.cdRef.detectChanges();
    }, 300);             
  }

 saveDowntime() {

  if (!this.selectedDowntime) return;
  const selected = this.selectedDowntime;

  const start = new Date(`1970-01-01T${selected.start_time}`);
  const end   = new Date(`1970-01-01T${selected.end_time}`);

  if (start >= end) {
      this.errorMsg = 'End time must be greater than start time';
      return;
  }

  this.errorMsg = ''

  // ----------PREPARE PAYLOAD (MATCH BACKEND)
    const payload: any = {
      id: selected.id,
      start_time: selected.start_time,
      end_time: selected.end_time,
      duration: selected.duration
    };

    // OPTIONAL: alarm support
    if (selected.alarm_id) {
      payload.alarm_id = selected.alarm_id;
    }
  
       // CALL BACKEND (action = edit)
    this.auth.updateDowntime(payload).subscribe({
      next: (res: any) => {

        // UPDATE UI LOCALLY
        const index = this.data.findIndex(d => d.id === selected.id);

        if (index !== -1) {
          this.data = [
            ...this.data.slice(0, index),
            { ...selected },
            ...this.data.slice(index + 1)
          ];
        }

        setTimeout(() => {
          this.closePopup();

          // ← THEN show toast after popup fully closes
          setTimeout(() => {
             this.showToast(res?.message || 'Downtime updated successfully');
          }, 200);

         }, 300);

      },

      error: () => {
        this.showToast('Failed to update downtime');
      }
    });
  }

  // ------Toast Handler (clean + reusable) -----
  showToast(message: string) {
    this.successMsg = message;
    this.isToastClosing = false;
    this.cdRef.detectChanges();

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.isToastClosing = true;  
      this.cdRef.detectChanges();
   
      setTimeout(() => {
        this.successMsg = '';
        this.toastTimer = null;
        this.cdRef.detectChanges();
      }, 400);

    }, 3000);

  }

  // -------Cleanup---------------
  ngOnDestroy() {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

}


