import { Component,Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Violation } from '../../../../../app/auth/service/auth';

@Component({
  selector: 'app-table',
  imports: [CommonModule],
  templateUrl: './table.html',
  styleUrl: './table.css',
})

export class Table {
  
  @Input() loading:    boolean     = false;
  @Input() violations: Violation[] = [];
 
  get hasData(): boolean {
    return !this.loading && this.violations.length > 0;
  }
 
  isUpper(v: Violation): boolean {
    return v.violation_type === 'Upper Limit';
  }
}
