import { Component,OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth } from '../../../../../app/auth/service/auth';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Permission } from '../../../../../app/directives/permission';

interface alarm {
  id?: number;
  alarm_name: string;
  alarm_number: string;
  alarm_type: string;
  alarm_code: string;
}

@Component({
  selector: 'app-alarm',
  imports: [CommonModule, FormsModule,Permission],
  templateUrl: './alarm.html',
  styleUrl: './alarm.css',
})

export class Alarm implements OnInit {

  alarms: alarm[] = [];
  loading = false;
  showModal = false;
  isEditing = false;
  saving = false;
  deleteConfirmId: number | null = null;
  isClosing = false;
  isDeleteClosing = false;

  form: alarm = {
    alarm_name: '', alarm_number: '', alarm_type: '', alarm_code: ''
  };

  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  toastVisible = false;
  private toastTimer: any = null;

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void { this.loadAlarms(); }

  loadAlarms() {
    this.loading = true;
    this.auth.getAlarms().subscribe({
      next: (res: any) => {
        this.alarms = res.alarms || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load alarms.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  openAddModal() {
    this.isEditing = false;
    this.form = { alarm_name: '', alarm_number: '', alarm_type: '', alarm_code: '' };
    this.showModal = true;
  }

  openEditModal(alarm: alarm) {
    this.isEditing = true;
    this.form = { ...alarm };
    this.showModal = true;
  }

  closeModal() {  

  this.isClosing = true;
  this.cdr.detectChanges();
  setTimeout(() => {
    this.showModal = false;
    this.isClosing = false;
    this.cdr.detectChanges();
  }, 240); 
}

  saveAlarm() {
    this.saving = true;
    const request$ = this.isEditing
      ? this.auth.updateAlarm(this.form as any)
      : this.auth.createAlarm(this.form as any);

    request$.subscribe({
      next: (res: any) => {
        this.saving = false;
        const successMsg = this.isEditing ? 'Alarm updated' : 'Alarm created';
        if (res.message === successMsg) {
          this.showToast(successMsg + ' successfully.', 'success');
          this.closeModal();
          this.loadAlarms();
        } else {
          this.showToast(res.error || res.message || 'Failed.', 'error');
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.showToast('Something went wrong.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  confirmDelete(id: number) { this.deleteConfirmId = id; }
  cancelDelete() { 
    this.isDeleteClosing = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.deleteConfirmId = null;
      this.isDeleteClosing = false;
      this.cdr.detectChanges();
    }, 240);
  }

  deleteAlarm(id: number) {
    this.auth.deleteAlarm(id).subscribe({
      next: (res: any) => {
        if (res.message === 'Alarm deleted') {
          this.showToast('Alarm deleted.', 'success');
          this.loadAlarms();
        } else {
          this.showToast(res.message || 'Delete failed.', 'error');
        }
        this.deleteConfirmId = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showToast('Something went wrong.', 'error');
        this.deleteConfirmId = null;
        this.cdr.detectChanges();
      }
    });
  }

  showToast(msg: string, type: 'success' | 'error', duration = 3000) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastMsg = msg;
    this.toastType = type;
    this.toastVisible = true;
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, duration);
  }

  goBack() { this.router.navigate(['/admin/settings']); }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
   }
}
