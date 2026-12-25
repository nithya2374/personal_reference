import { Component,OnInit } from '@angular/core';
import { Auth } from '../../../../app/auth/service/auth';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements  OnInit {

   role = '';
   isNavigating = false;

   modules =[
    /* {
      id: 'oee',
      title: 'OEE Monitoring',
      description: 'Track overall Equipment Effectiveness',
      icon: '📊',
      color: 'blue',
      route: '/admin/oee'
     }, */
     {
      id: 'Condition Monitoring',
      title: 'Condition Monitoring',
      description: 'Monitor machine parameters in real-time',
      icon: '📈',
      color: 'green',
      route: '/admin/condition'
     },

     {
      id: 'settings',
      title: 'Settings',
      description: 'Configure system and manage data',
      icon: '⚙️',
      color: 'purple',
      route: '/admin/settings'
    },
   ];

  constructor(private auth: Auth, private router: Router) {}

  ngOnInit() {
    this.role = this.auth.getrole();
   }
 
  openModule(route: string) {
    this.isNavigating = true;
    setTimeout(() => {
      this.router.navigate([route]);
    }, 300);
  }

  canView(page: string): boolean {
     return this.auth.canview(page);
  }
 
}

