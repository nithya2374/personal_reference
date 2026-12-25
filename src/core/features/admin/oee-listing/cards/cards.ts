import { Component,Input,ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DashboardCards {
  total_produced: number;
  accepted: number;
  rejected: number;
  uptime: number;
  downtime: number;
}

@Component({
  selector: 'app-cards',
  imports: [CommonModule],
  templateUrl: './cards.html',
  styleUrl: './cards.css',
  standalone:true,
  encapsulation: ViewEncapsulation.None
})


export class Cards {

   @Input() data: DashboardCards |null= null;

   @Input() loading: boolean = false;

   formatHours(value: number): string {
    return value.toString();
   }

   formatNumber(value: number): string {
    return value.toFixed(2);
   }

}


  
