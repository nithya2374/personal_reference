import { Component,OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';
import { Permission } from '../../../../../app/directives/permission';

interface Users {
  id?: number;
  username: string;
  name: string;
  email: string;
  role: string;
  phone_number: string;
  employee_id: string;
  password?: string;
}

@Component({
  selector: 'app-user',
  imports: [CommonModule, FormsModule, Permission],
  standalone:true,
  templateUrl: './user.html',
  styleUrl: './user.css',
})

export class User implements OnInit {

  users: Users[] = [];
  loading = false;
  showModal = false;
  isEditing = false;
  isLoggingOut = false;    
  saving = false;
  deleteConfirmId: number | null = null;
  isClosing       = false;
  isDeleteClosing = false;

  form: Users = {
    username: '', name: '', email: '',
    role: 'Employee', phone_number: '', employee_id: '', password: ''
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

  ngOnInit(): void {

     this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.auth.getUsers().subscribe({
      next: (res: any) => {
        this.users = res.users || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load users.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  openAddModal() {
    this.isEditing = false;
    this.form = { username: '', name: '', email: '', role: 'Employee', phone_number: '', employee_id: '', password: '' };
    this.showModal = true;
  }

   // ── EDIT ──
  openEditModal(user: Users) {
    this.isEditing = true;
    this.form = { ...user };  // fill form with existing data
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

   saveUser() {
    this.saving = true;

    const request$ = this.isEditing
      ? this.auth.updateUser(this.form as any)   // ← edit
      : this.auth.createUser(this.form as any);  // ← add

    request$.subscribe({
      next: (res: any) => {
        this.saving = false;
        const successMsg = this.isEditing ? 'User updated' : 'User created';
        if (res.message === successMsg) {
          this.showToast(
            this.isEditing ? 'User updated successfully.' : 'User created successfully.',
            'success'
          );
          this.closeModal();
          this.loadUsers();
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
    setTimeout(() => {
      this.deleteConfirmId = null;
      this.isDeleteClosing = false;
    }, 250);
  }

  deleteUser(id: number) {
    this.auth.deleteUser(id).subscribe({
      next: (res: any) => {
        if (res.message === 'User deleted') {
          this.showToast('User deleted.', 'success');
          this.loadUsers();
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

  getRoleBadgeClass(role: string): string {
    switch (role?.toLowerCase()) {
      case 'admin':    return 'badge-admin';
      case 'manager':  return 'badge-manager';
      case 'employee': return 'badge-employee';
      default:         return 'badge-default';
    }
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

  goBack() {
    this.router.navigate(['/admin/settings']);
  }

  logout(): void {
    this.isLoggingOut = true;
    setTimeout(() => {
      this.auth.logout();
      this.router.navigate(['/login']);
    }, 300);
  }
}

