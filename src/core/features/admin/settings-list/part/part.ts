import { Component,OnInit,ChangeDetectorRef} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../../app/auth/service/auth';
import { Permission } from '../../../../../app/directives/permission';

interface part {
  id?: number;
  part_name: string;
  part_number: string;
  customer_code: string;
  description: string;
}

@Component({
  selector: 'app-part',
  imports: [CommonModule,FormsModule,Permission],
  templateUrl: './part.html',
  styleUrl: './part.css',
})

export class Part implements OnInit{

  parts: part[] = [];
  loading       = false;
  showModal     = false;
  isEditing     = false;
  saving        = false;
  deleteConfirmId: number | null = null;
  isClosing       = false;
  isDeleteClosing = false;
  isLoggingOut    = false;
 
  form: part = {
    part_name:     '',
    part_number:   '',
    customer_code: '',
    description:   ''
  };
 
  toastMsg                       = '';
  toastType: 'success' | 'error' = 'success';
  toastVisible                   = false;
  private toastTimer: any        = null;
 
  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit() {
    this.loadParts();
  }
 
  loadParts() {
    this.loading = true;
    this.auth.partAction({ action: 'view' }).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.parts = res.parts || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load parts.', 'error');
        this.cdr.detectChanges();
      }
    });
  }
 
  openAddModal() {
    this.isEditing = false;
    this.form = { part_name: '', part_number: '', customer_code: '', description: '' };
    this.showModal = true;
  }
 
  openEditModal(part: part) {
    this.isEditing = true;
    this.form = { ...part };
    this.showModal = true;
  }
 
  closeModal() {
    this.isClosing = true;
    setTimeout(() => {
      this.showModal = false;
      this.isClosing = false;
      this.isEditing = false;
    }, 250);
  }
 
  savepart() {
    if (!this.isFormValid()) {
      this.showToast('Please Enter all details...', 'error');
      return;
    }

    this.saving = true;
    const payload = this.isEditing
      ? { action: 'update', ...this.form }
      : { action: 'create', ...this.form };
 
    this.auth.partAction(payload).subscribe({
      next: (res: any) => {
        this.saving = false;
        const msg = this.isEditing ? 'Part updated successfully' : 'Part created successfully';
        if (res.message === msg) {
          this.showToast(res.message, 'success');
          this.closeModal();
          this.loadParts();
        } else {
          this.showToast(res.message || 'Operation failed.', 'error');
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
 
  private isFormValid(): boolean {
    return [
      this.form.part_name,
      this.form.part_number,
      this.form.customer_code,
      this.form.description
    ].every(value => value?.toString().trim().length > 0);
  }

  confirmDelete(id: number) {
    this.deleteConfirmId = id;
  }
 
  cancelDelete() {
   this.isDeleteClosing = true;
    setTimeout(() => {
     this.deleteConfirmId  = null;
     this.isDeleteClosing  = false;
    }, 250);
  }
 
  deletePart(id: number) {
    this.auth.partAction({ action: 'delete', id }).subscribe({
      next: (res: any) => {
        if (res.message === 'Part deleted successfully') {
          this.showToast('Part deleted.', 'success');
          this.loadParts();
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
    this.toastMsg     = msg;
    this.toastType    = type;
    this.toastVisible = true;
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, duration);
  }
 
  goBack() {
    this.router.navigate(['/admin/settings']);
  }

  logout(): void {
    this.isLoggingOut = true;
    setTimeout(() => {
      this.auth.logout();
      this.router.navigate(['/login']);
    }, 400);
  }
}
