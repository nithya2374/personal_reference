import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../service/auth';
import { RouterLink } from '@angular/router';

type ToastType = 'success' | 'error';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})

export class Register {

  form = { name: '', username: '', email: '', phone_number: '', employee_id: '', password: '',/*role: '' */};
  loading = false;
 
  // toast
  toastMsg  = '';
  toastType: ToastType = 'success';
  toastVisible = false;
  private toastTimer: any = null;

  constructor(private auth: Auth,private cdr: ChangeDetectorRef) {}

  // ── Toast helper ───
  showToast(msg: string, type: ToastType = 'success', duration = 5000) {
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
 
   onSubmit() {
    this.loading = true;

    this.auth.register(this.form).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.error) {
          this.showToast(res.error, 'error');
        } 
        else {
          this.showToast(res.message || 'Registered successfully!', 'success');
          this.form = { name: '', username: '', email: '', phone_number: '', employee_id: '', password: '',/*role: '' */};
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.showToast('Something went wrong. Please try again.', 'error');
        this.cdr.detectChanges();
      }
    });
  }
}
