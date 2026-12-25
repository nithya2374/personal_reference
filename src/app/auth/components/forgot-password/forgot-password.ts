import { Component,ChangeDetectorRef } from '@angular/core';
import { Router ,RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../service/auth';


type Phase = 1 | 2 | 3;
type ToastType = 'success' | 'error';
 

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule,FormsModule,RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
  standalone:true,
})

export class ForgotPassword {


  phase: Phase = 1;
  otpBlocked = false;   // true when OTP expired or not found
 
  form = {
    username:     '',
    email:        '',
    otp:          '',
    new_password: ''
  };
 
  showPassword = false;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
  loading = false;
 
  // toast popup
  toastMsg     = '';
  toastType: ToastType = 'success';
  toastVisible = false;
  private toastTimer: any = null;
 
  constructor(private auth: Auth, private cdr: ChangeDetectorRef,private router: Router) {}

  // ── Toast helper ────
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
 
  // ── Phase 1: Send OTP ───
  sendOtp() {
    this.loading = true;
 
    this.auth.forgotPassword({
      username: this.form.username,
      email:    this.form.email
    }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.message === 'OTP sent successfully') {
          this.phase = 2;
          this.showToast('OTP sent! Check your inbox.', 'success');
        } else {
          this.showToast(res.message || res.error || 'Failed to send OTP.', 'error');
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
 
  // ── Phase 2: Verify OTP ─────
  verifyOtp() {
    this.loading = true;
    this.auth.verifyOtp({
      username: this.form.username,
      otp:      this.form.otp
    }).subscribe({
      next: (res) => {
        this.loading = false;
        this.form.otp='';

        if (res.message === 'OTP verified') {
          this.phase = 3;
          this.showToast('OTP verified! Set new password.', 'success');
        } 
        else if (res.message === 'OTP expired. Please request a new OTP.') {
        // expired — user must click Resend OTP
        this.otpBlocked = true;  
        this.showToast('OTP expired. Please click Resend OTP.', 'error');

        } 
        else if (res.message === 'No OTP found. Please request again.') {
        // no OTP in DB — user must click Resend OTP
        this.otpBlocked = true;  
        this.showToast('No OTP found. Please click Resend OTP.', 'error');

        } 
        else if (res.message === 'Invalid OTP') {
        // wrong OTP — user can retype or resend
        this.showToast('Incorrect OTP. Please try again or click Resend OTP.', 'error');

        } 
        else {
        // user not found or any other message
        this.showToast(res.message || 'Verification failed.', 'error');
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
 
  resendOtp() {
  this.form.otp  = '';
  this.otpBlocked = false; 
  this.loading    = true;

  this.auth.resendOtp({
    username: this.form.username
  }).subscribe({
    next: (res) => {
      this.loading = false;
      if (res.message === 'OTP resent successfully') {
        this.showToast('New OTP sent! Check your inbox.', 'success');
      } 
      else {
        this.showToast(res.message || 'Failed to resend OTP.', 'error');
      }
      this.cdr.detectChanges();
    },
    error: () => {
      this.loading = false;
      this.showToast('Something went wrong. Please try again.', 'error');
      this.cdr.detectChanges();
    }
  });  // ← re-enable verify button
  }
  
  // ── Phase 3: Save new password ───
  savePassword() {
    this.loading = true;
 
    this.auth.resetPassword({
      username:     this.form.username,
      new_password: this.form.new_password
    }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.message === 'Password reset successfully') {
          this.showToast('Password updated! Redirecting to login...', 'success', 2000);
          this.cdr.detectChanges();
          setTimeout(() => this.router.navigate(['/login']), 2200);
        } 
        else {
          this.showToast(res.message || res.error || 'Reset failed.', 'error');
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.loading = false;
        this.showToast('Something went wrong. Please try again.', 'error');
        this.cdr.detectChanges();
      }
    });
  }
}