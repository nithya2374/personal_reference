import { Component ,inject,Input} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router} from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})

export class Header {

  @Input() status: 'RUNNING' | 'STOPPED' = 'RUNNING';

  private router = inject(Router);

  get isRunning(): boolean {
    return this.status === 'RUNNING';
  }

  goBack(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  downloadPDF(): void {
    window.print();
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
