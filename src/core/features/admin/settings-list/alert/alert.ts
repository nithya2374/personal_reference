import { Component, inject, OnInit ,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule }  from '@angular/forms';
import { finalize }  from 'rxjs';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';


interface Recipient {
  id:    number;
  name:  string;
  email: string;
}

@Component({
  selector:    'app-alert',
  imports:     [CommonModule, FormsModule],
  templateUrl: './alert.html',
  styleUrl:    './alert.css',
})

export class Alert implements OnInit {

  private auth = inject(Auth);
  private cdr  = inject( ChangeDetectorRef);
  private router = inject(Router);

  // ── State ────────────
  cmmsAlerts   = false;
  pdfReports   = false;
  frequency    = 'Daily';
  recipients:  Recipient[] = [];
  allUsers:    Recipient[] = [];
  selectedUser = '';

  // ── Loaders ───────────
  loading     = true;        
  saveLoading = false;
  addLoading  = false;
  removingId: number | null = null;

  // ── Toast (unified pattern) ───────────────────────────
  toastMsg                     = '';
  toastType: 'success'|'error' = 'success';
  toastVisible                 = false;
  private toastTimer: any      = null;

  // ── Permissions — set in ngOnInit, NOT here ──────────
  // declare only, assign in ngOnInit after localStorage is ready
  canSave         = false;
  isLoggingOut    = false;
  canAddRecipient = false;
  canRemove       = false;

  frequencies = ['Daily', 'Weekly', 'Monthly'];

  // ─────────────────────────────────────────────────────
  ngOnInit(): void {
    /*----Backend mode---// Set AFTER component init so localStorage role is available
    this.canSave         = this.auth.hasPermission('alert:save-config');
    this.canAddRecipient = this.auth.hasPermission('alert:add-recipient');
    this.canRemove       = this.auth.hasPermission('alert:remove-recipient');*/

    this.canSave         = this.auth.hasPermission('Alert Details:edit');
    this.canAddRecipient = this.auth.hasPermission('Alert Details:create');
    this.canRemove       = this.auth.hasPermission('Alert Details:delete');

    this.loadConfig();

    if (this.canAddRecipient) {
      this.loadUsers();
    }
  }

  // ── ACTION: view ─────────────────────────────────────
   loadConfig(): void {
    this.loading = true;
    this.auth.viewAlertConfig().pipe(
      finalize(() => { this.loading = false; this.cdr.detectChanges(); })
    ).subscribe({
      next: (res: any) => {
        this.cmmsAlerts = res.cmms_alerts ?? false;
        this.pdfReports = res.pdf_reports ?? false;
        this.frequency  = res.frequency   ?? 'Daily';
        this.recipients = res.recipients  ?? [];
      },
      error: () => { this.showToast('Failed to load configuration.', 'error'); }
    });
  }

  // ── Load users for dropdown ───────────────────────────
   loadUsers(): void {
    this.auth.getUsers().subscribe({
      next: (res: any) => {
        this.allUsers = Array.isArray(res) ? res : (res.users ?? []);
      },
      error: () => { this.showToast('Failed to load users.', 'error'); }
    });
  }

  // ── Users not already in recipients ──────────────────
   get availableUsers(): Recipient[] {
    const existingIds = new Set(this.recipients.map(r => r.id));
    return this.allUsers.filter(u => !existingIds.has(u.id));
  }

  // ── ACTION: save_config ───────────────────────────────
  onSaveConfig(): void {
    if (!this.canSave) return;
    this.saveLoading = true;
    this.auth.saveAlertConfig({
      cmms_alerts: this.cmmsAlerts,
      pdf_reports: this.pdfReports,
      frequency:   this.frequency
    }).pipe(
      finalize(() => this.saveLoading = false)
    ).subscribe({
      next:  (res: any) => { this.showToast(res.message || 'Configuration saved.', 'success'); },
      error: (err: any) => { this.showToast(err.error?.message || 'Failed to save configuration.', 'error'); }
    });
  }

  // ── ACTION: add_recipient ─────────────────────────────
    onAddRecipient(): void {
    if (!this.canAddRecipient || !this.selectedUser) return;
    const userId = Number(this.selectedUser);
    this.addLoading = true;
    this.auth.addAlertRecipient(userId).pipe(
      finalize(() => this.addLoading = false)
    ).subscribe({
      next: (res: any) => {
        if (res.message === 'Already added') {
          this.showToast('User is already a recipient.', 'error');
          return;
        }
        const user = this.allUsers.find(u => u.id === userId);
        if (user) this.recipients.push({ ...user });
        this.selectedUser = '';
        this.showToast('Recipient added successfully.', 'success');
      },
      error: (err: any) => {
        const msg = err.status === 404
          ? 'User not found.'
          : (err.error?.message || 'Failed to add recipient.');
        this.showToast(msg, 'error');
      }
    });
  }

  // ── ACTION: remove_recipient ──────────────────────────
   onRemoveRecipient(userId: number): void {
    if (!this.canRemove) return;
    this.removingId = userId;
    this.auth.removeAlertRecipient(userId).pipe(
      finalize(() => this.removingId = null)
    ).subscribe({
      next: (res: any) => {
        this.recipients = this.recipients.filter(r => r.id !== userId);
        this.showToast(res.message || 'Recipient removed.', 'success');
      },
      error: (err: any) => {
        this.showToast(err.error?.message || 'Failed to remove recipient.', 'error');
      }
    });
  }

  // ── Toast Helpers ─────────────────────────────────────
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
 
  goBack(): void  { this.router.navigate(['/admin/settings']); }
 
  logout(): void {
    this.isLoggingOut = true;
    setTimeout(() => {
      this.auth.logout();
      this.router.navigate(['/login']);
    }, 300);
  }
}