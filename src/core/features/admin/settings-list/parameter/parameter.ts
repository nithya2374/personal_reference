import { Component,OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Permission } from '../../../../../app/directives/permission';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

interface Param {
  id?: number;
  parameter_name: string;
  category: string;
  unit: string;
  lower_limit: string;
  upper_limit: string;
  machine_type: string;
  is_active?:boolean; //add
  alarm: boolean; //add
  alarm_address_type: string; //add
  alarm_address: number | null; //add
  alarm_lower_limit: number | null;
  alarm_upper_limit: number | null;
  warning: boolean; //add
  warning_address_type: string; //add
  warning_address: number | null;//add
  warning_lower_limit: number | null;
  warning_upper_limit: number | null;
  alarm_address_value: number | null;
  warning_address_value: number | null;
}

@Component({
  selector: 'app-parameter',
  imports: [CommonModule,FormsModule,Permission],
  templateUrl: './parameter.html',
  styleUrl: './parameter.css',
})

export class Parameter implements OnInit{

  params: Param[] = [];
  loading = false;
  showModal = false;
  isEditing = false;
  saving = false;
  deleteConfirmId: number | null = null;
  isClosing = false;
  isDeleteClosing = false;

  form: Param = {
    parameter_name: '', category: '', unit: '',
    lower_limit: '', upper_limit: '', machine_type: '',
     alarm: false, alarm_address_type: '', alarm_address: null,
      alarm_lower_limit: null, alarm_upper_limit: null,
    warning: false, warning_address_type: '', warning_address: null,
     warning_lower_limit: null, warning_upper_limit: null,
     alarm_address_value: null,warning_address_value: null,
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

  ngOnInit(): void { this.loadParams(); }

  loadParams() {
    this.loading = true;
    this.auth.getParameters().subscribe({
      next: (res: any) => {
        this.params = res.parameters || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load parameters.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  openAddModal() {
    this.isEditing = false;
    this.form = { parameter_name: '', category: '', unit: '', lower_limit: '', upper_limit: '', machine_type: '' ,
      alarm: false, alarm_address_type: '', alarm_address: null,
      warning: false, warning_address_type: '', warning_address: null,
      alarm_lower_limit: null, alarm_upper_limit: null,
      warning_lower_limit: null, warning_upper_limit: null,
      alarm_address_value: null, warning_address_value: null
    };
    this.showModal = true;
  }

  openEditModal(param: Param) {
    this.isEditing = true;
    this.form = { ...param,
       alarm: param.alarm ?? false,
    alarm_address_type: param.alarm_address_type ?? '',
    alarm_address: param.alarm_address ?? null,
    alarm_lower_limit: param.alarm_lower_limit ?? null,
    alarm_upper_limit: param.alarm_upper_limit ?? null,
    warning: param.warning ?? false,
    warning_address_type: param.warning_address_type ?? '',
    warning_address: param.warning_address ?? null,
    warning_lower_limit: param.warning_lower_limit ?? null,
    warning_upper_limit: param.warning_upper_limit ?? null
    };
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

  saveParam() {
    this.saving = true;
    const request$ = this.isEditing
      ? this.auth.updateParameter(this.form as any)
      : this.auth.createParameter(this.form as any);

    request$.subscribe({
      next: (res: any) => {
        this.saving = false;
        const successMsg = this.isEditing ? 'Parameter updated' : 'Parameter created';
        if (res.message === successMsg) {
          this.showToast(successMsg + ' successfully.', 'success');
          this.closeModal();
          this.loadParams();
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

  deleteParam(id: number) {
    this.auth.deleteParameter(id).subscribe({
      next: (res: any) => {
        if (res.message === 'Parameter deleted') {
          this.showToast('Parameter deleted.', 'success');
          this.loadParams();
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

  /*----static-----*/
  toggleActive(param: Param) {
  param.is_active = !param.is_active;
  this.cdr.detectChanges();
 }

 calculateLimits() {
  const lower = parseFloat(this.form.lower_limit);
  const upper = parseFloat(this.form.upper_limit);

  if (!isNaN(lower) && !isNaN(upper)) {
    this.form.alarm_lower_limit   = lower - 50;
    this.form.alarm_upper_limit   = upper + 50;
    this.form.warning_lower_limit = lower - 50;
    this.form.warning_upper_limit = upper + 50;
    this.cdr.detectChanges();
  }
}

incrementAddress(field: 'alarm_address' | 'warning_address') {
  const current = +(this.form[field] || 0);
  this.form[field] = current >= 50 ? 50 : current + 1;
}

decrementAddress(field: 'alarm_address' | 'warning_address') {
  const current = +(this.form[field] || 0);
  this.form[field] = current <= -50 ? -50 : current - 1;
}

}
