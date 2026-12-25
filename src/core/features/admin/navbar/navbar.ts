import { Component,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../../../../app/auth/service/auth';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
  standalone:true,
})

export class Navbar implements OnInit {

  userName = 'Admin';
  userRole = 'Admin';

  constructor(private router: Router, private auth: Auth) {}
    
    ngOnInit(): void {
     const role = localStorage.getItem('role');
      if (role) {
        this.userRole = role.charAt(0).toUpperCase() + role.slice(1);
      }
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
}
