import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../../app/auth/service/auth';


function hasStoredToken(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const token = localStorage.getItem('access_token') ?? localStorage.getItem('token');
  return !!token && token !== 'undefined' && token !== 'null';
}

@Component({
  selector: 'app-redirect',
  imports: [],
  templateUrl: './redirect.html',
  styleUrl: './redirect.css',
})

export class Redirect implements OnInit {

  constructor(private router: Router, private auth: Auth) {}

  ngOnInit() {
    if (typeof window === 'undefined') {
      return;
    }

    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}

