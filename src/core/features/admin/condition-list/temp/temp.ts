import { Component ,Input} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-temp',
  imports: [CommonModule],
  templateUrl: './temp.html',
  styleUrl: './temp.css',
  standalone:true,
})

export class Temp {

  @Input() loading: boolean = false;
 
  @Input() paramInfo: {
    name:        string;
    unit:        string;
    upper_limit: number;
    lower_limit: number;
  } | null = null;
 
  @Input() highestValue: number = 0;
  @Input() lowestValue:  number = 0;
}
