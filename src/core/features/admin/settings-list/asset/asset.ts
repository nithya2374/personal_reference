import { Component , OnInit, ChangeDetectorRef} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';
import { Permission } from '../../../../../app/directives/permission';

interface Assets {
  id?: number;
  asset_name: string;
  asset_number: string;
  type: string;
  controller: string;
  ip_address: string;
  port: string;
}

@Component({
  selector: 'app-asset',
  imports: [FormsModule,CommonModule,Permission],
  templateUrl: './asset.html',
  styleUrl: './asset.css',
})

export class Asset implements OnInit{

  assets: Assets[] = [];
  loading = false;
  showModal = false;
  isEditing = false;
  saving = false;
  deleteConfirmId: number | null = null;
  isClosing       = false;
  isDeleteClosing = false;
  currentPage = 1;
  pageSize = 10;
 
  form: Assets = {
    asset_name: '',
    asset_number: '',
    type: '',
    controller: '',
    ip_address: '',
    port: ''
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
 
  ngOnInit() {
    this.loadAssets();
  }
 
  loadAssets(afterLoad?: () => void) {
    this.loading = true;
    this.auth.assetAction({ action: 'view' }).subscribe({
      next: (res: any) => {
        this.assets  = this.normalizeAssets(res);
        this.currentPage = 1;
        this.loading = false;
        this.cdr.detectChanges();
        if (afterLoad) afterLoad();
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        if (error.status === 401) {
          this.auth.logout();
          this.showToast('Session expired. Please log in again.', 'error');
          setTimeout(() => this.router.navigate(['/login']), 1500);
        } else {
          this.showToast('Failed to load assets.', 'error');
        }
        this.cdr.detectChanges();
      }
    });
  }
 
  openAddModal() {
    this.isEditing = false;
    this.form = { asset_name: '', asset_number: '', type: '', controller: '', ip_address: '', port: '' };
    this.showModal = true;
  }
 
  openEditModal(asset: Assets) {
    this.isEditing = true;
    this.form = { ...asset };
    this.showModal = true;
  }
 
  closeModal(afterClose?: () => void): void {
    this.isClosing = true;
    setTimeout(() => {
      this.showModal  = false;
      this.isClosing  = false;
      this.isEditing  = false;
      this.cdr.detectChanges();
      if (afterClose) {
        afterClose();
      }
    }, 250);
  }
 
  private isFormValid(): boolean {
    return [
      this.form.asset_name,
      this.form.asset_number,
      this.form.type,
      this.form.controller,
      this.form.ip_address,
      this.form.port
    ].every(value => value?.toString().trim().length > 0);
  }
 
  saveAsset() {
    if (!this.isFormValid()) {
      this.showToast('Please enter all asset details.', 'error');
      return;
    }

    this.saving = true;
    const payload = this.isEditing
      ? { action: 'update', ...this.form }
      : { action: 'create', ...this.form };
 
    this.auth.assetAction(payload).subscribe({
      next: (res: any) => {
        this.saving = false;
        const msg = this.isEditing ? 'Asset updated successfully' : 'Asset created successfully';
        if (res.message === msg) {
          this.closeModal(() => {
            setTimeout(() => {
              this.loadAssets(() => {
                this.showToast(res.message, 'success');
              });
            }, 240);
          });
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
 
  deleteAsset(id: number) {
    this.isDeleteClosing = true;
    setTimeout(() => {
      this.auth.assetAction({ action: 'delete', id }).subscribe({
        next: (res: any) => {
          if (res.message === 'Asset deleted successfully') {
            this.showToast('Asset deleted.', 'success');
            this.loadAssets();
          } else {
            this.showToast(res.message || 'Delete failed.', 'error');
          }
          this.deleteConfirmId = null;
          this.isDeleteClosing = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.showToast('Something went wrong.', 'error');
          this.deleteConfirmId = null;
          this.isDeleteClosing = false;
          this.cdr.detectChanges();
        }
      });
    }, 250);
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
 
  get hasAssets(): boolean {
    return Array.isArray(this.assets) && this.assets.length > 0;
  }
 
  private normalizeAssets(response: any): Assets[] {
    if (Array.isArray(response)) {
      return response;
    }
    if (!response || typeof response !== 'object') {
      return [];
    }
    if (Array.isArray(response.assets)) {
      return response.assets;
    }
    if (Array.isArray(response.data)) {
      return response.data;
    }
    const deepArray = this.findNestedArray(response);
    return Array.isArray(deepArray) ? deepArray : [];
  }
 
  private findNestedArray(value: any): any[] | undefined {
    if (Array.isArray(value)) {
      return value;
    }
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) {
        const nested = this.findNestedArray(child);
        if (Array.isArray(nested)) {
          return nested;
        }
      }
    }
    return undefined;
  }

  goBack() {
    this.router.navigate(['/admin/settings']);
  }

   logout(): void {
    this.auth.logout();
    document.body.classList.add('page-logout-transition');
    setTimeout(() => {
      this.router.navigate(['/login']).then(() => {
        document.body.classList.remove('page-logout-transition');
      });
    }, 240);
  }

  get totalPages(): number {
        return Math.ceil(this.assets.length / this.pageSize);
  }

  get paginatedAssets(): Assets[] {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.assets.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
     return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number) {
     if (page >= 1 && page <= this.totalPages) {
       this.currentPage = page;
     }
  }

}
