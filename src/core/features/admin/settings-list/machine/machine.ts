import { Component,OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';
import { Permission } from '../../../../../app/directives/permission';

interface machine {
  machine_name : string;
  current_part : string;
  planned_qty  : number;
  rejected_qty : number;
  operator     : string;
}

@Component({
  selector: 'app-machine',
  imports: [CommonModule,FormsModule,Permission],
  templateUrl: './machine.html',
  styleUrl: './machine.css',
})

export class Machine implements OnInit{

  machines: machine[] = [];
  loading   = false;
  showModal = false;
  isEditing = false;
  saving  = false;
  deleteConfirmName : string | null = null;   // machines use name, not id
  isClosing = false;
  isDeleteClosing = false;

  form: machine = {
    machine_name : '',
    current_part : '',
    planned_qty  : 0,
    rejected_qty : 0,
    operator     : ''
  };

  toastMsg              = '';
  toastType : 'success' | 'error' = 'success';
  toastVisible          = false;
  private toastTimer: any = null;

  constructor(
    private auth : Auth,
    private router: Router,
    private cdr  : ChangeDetectorRef
  ) {}

  ngOnInit(): void { this.loadMachines(); }

 
  // loadmachine//
  loadMachines() {
    this.loading = true;
    this.auth.getMachines().subscribe({
      next: (res: any) => {
        this.machines = res.machines || [];
        this.loading  = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Failed to load machines.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  //modal controls//
  openAddModal() {
    this.isEditing = false;
    this.form = {
      machine_name : '',
      current_part : '',
      planned_qty  : 0,
      rejected_qty : 0,
      operator     : ''
    };
    this.showModal = true;
  }

  openEditModal(machine: machine) {
    this.isEditing = true;
    this.form      = { ...machine };    // pre-fill form with row data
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

  saveMachine() {
    this.saving = true;

    const request$ = this.isEditing
      ? this.auth.updateMachine(this.form as any)
      : this.auth.createMachine(this.form.machine_name);

    const successMsg = this.isEditing ? 'Machine updated' : 'Machine created';

    request$.subscribe({
      next: (res: any) => {
        this.saving = false;
        if (res.message === successMsg) {
          this.showToast(successMsg + ' successfully.', 'success');
          this.closeModal();
          this.loadMachines();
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

  
  confirmDelete(machine_name: string) { this.deleteConfirmName = machine_name; }
  cancelDelete(){
    this.isDeleteClosing = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.deleteConfirmName = null;
      this.isDeleteClosing   = false;
      this.cdr.detectChanges();
    } , 240);
 }

  deleteMachine(machine_name: string) {
    this.auth.deleteMachine(machine_name).subscribe({
      next: (res: any) => {
        if (res.message === 'Machine deleted') {
          this.showToast('Machine deleted.', 'success');
          this.loadMachines();
        } else {
          this.showToast(res.message || 'Delete failed.', 'error');
        }
        this.deleteConfirmName = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showToast('Something went wrong.', 'error');
        this.deleteConfirmName = null;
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

  goBack() { this.router.navigate(['/admin/settings']); }

  logout(): void {
   this.auth.logout();
    this.router.navigate(['/login']);
  }
}
