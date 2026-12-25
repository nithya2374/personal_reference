import { Component ,OnInit} from '@angular/core';
import { RouterOutlet,Router ,NavigationEnd} from '@angular/router';
import { Navbar } from '../navbar/navbar';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-adminlayout',
  imports: [RouterOutlet, Navbar,CommonModule],
  templateUrl: './adminlayout.html',
  styleUrl: './adminlayout.css',
  standalone:true,
})

export class Adminlayout implements OnInit{

  showNavbar = true;

  // ← add any routes where navbar should be hidden
  private hideNavbarRoutes = [
    '/admin/oee',
    '/admin/condition',
    '/admin/settings',
    '/admin/settings-list/access-control',
    '/admin/settings-list/asset',
    '/admin/settings-list/part',
    '/admin/settings-list/user',
    '/admin/settings-list/parameter',
    '/admin/settings-list/alarm',
    '/admin/settings-list/machine',
    '/admin/settings-list/alert',
  ];

  constructor(private router: Router) {}

  ngOnInit() {

    //  check current URL immediately on load
    this.showNavbar = !this.hideNavbarRoutes.includes(this.router.url);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.showNavbar = !this.hideNavbarRoutes.includes(event.urlAfterRedirects);
      });
  }
}
