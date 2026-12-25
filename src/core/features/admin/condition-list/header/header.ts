import { Component, inject, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth } from '../../../../../app/auth/service/auth';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
  standalone:true,
})

export class Header {
  
  private router = inject(Router);
  private auth = inject (Auth);
  @Output() logoutClicked = new EventEmitter<void>();

  goBack(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  logout(): void {
    this.logoutClicked.emit();
    /*setTimeout(() => {
      localStorage.removeItem('token');
      this.router.navigate(['/login']);
    }, 300);*/
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}


