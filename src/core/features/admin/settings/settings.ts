import { Component,OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Permission } from '../../../../app/directives/permission';
import { Auth } from '../../../../app/auth/service/auth';

@Component({
  selector: 'app-settings',
  imports: [CommonModule,Permission],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})

export class Settings implements OnInit {

  userName = 'Admin';
  userRole = 'Admin';

  pages: { label: string; route: string; permission: string | null }[] = [
    /* { label: 'Access Control',   route: '/admin/settings-list/access-control', permission: 'admin' },*/
     { label: 'Asset Details',    route: '/admin/settings-list/asset', permission: 'Asset Details:view' },
    /* { label: 'Part Details',     route: '/admin/settings-list/part', permission: 'Part Details:view' },*/
    /* { label: 'User Management',  route: '/admin/settings-list/user', permission: 'User Management:view' },*/
     { label: 'Parameter Details', route: '/admin/settings-list/parameter', permission:'Parameter Details:view'},
    /* { label: 'Alarm Details',    route: '/admin/settings-list/alarm', permission:'Alarm Details:view'},*/
     /*{ label: 'Data Assign',      route: '/admin/settings-list/machine', permission:'Data Assign:view'},*/
     /*{ label: 'Alerts & Mail',    route: '/admin/settings-list/alert', permission:'Alerts & Mail:view'},*/
  ];

  constructor(private router: Router, private auth: Auth) {}
 
  openPage(route: string) {
    this.router.navigate([route]);
  }
 
  goBack() {
    this.router.navigate(['/admin/dashboard']);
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

    ngOnInit(): void {
     const role = localStorage.getItem('role');
      if (role) {
        this.userRole = role.charAt(0).toUpperCase() + role.slice(1);
      }
    }
}
