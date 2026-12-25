import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../service/auth';
import { Router,RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})

export class Login {

  form = { username: '', password: '' };
  loading = false;
  showPassword = false;  
 
  // toast
  toastMsg = '';
  toastType: 'success' | 'error' = 'success';
  toastVisible = false;
  private toastTimer: any = null;

 
  constructor(private auth: Auth, private cdr: ChangeDetectorRef,private router: Router) { }

  // ── Toast helper ──
  showToast(msg: string, type: 'success' | 'error' = 'success', duration = 3000) {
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

  togglePassword() {           // ← add this method
    this.showPassword = !this.showPassword;
  }
  
  // ── Submit ────
  onSubmit() {
    this.loading = true;

    this.auth.login(this.form).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.message === 'Login successful') {
          
          this.showToast('Login successful! Redirecting...', 'success'); 
          document.body.classList.add('page-logout-transition');
          setTimeout(() => {
            if (res.role) {
              this.router.navigate(['/redirect']).then(() => {
                document.body.classList.remove('page-logout-transition');
              });
            } else {
              this.router.navigate(['/unauthorized']).then(() => {
                document.body.classList.remove('page-logout-transition');
              });
            }
          }, 240);
        } 
        else {
          this.showToast(res.message || res.error || 'Login failed.', 'error');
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
