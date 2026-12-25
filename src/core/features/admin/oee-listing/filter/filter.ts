import { Component,OnChanges,Input,Output,EventEmitter,SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { 
  FilterOptions,
  ShiftOption } from '../../../../../app/auth/service/auth';

@Component({
  selector: 'app-filter',
  imports: [CommonModule,FormsModule],
  templateUrl: './filter.html',
  styleUrl: './filter.css',
  standalone:true,
})

export class Filter implements OnChanges {

  @Input() options: FilterOptions | null = null;

  @Output() filterChange = new EventEmitter<{
    machine: string;
    part: string;
    shift: string;
    date: string;
  }>();

  selectedMachine:  string        = '';
  selectedPart:     string        = '';
  selectedShift:    string        = '';
  //Default = today
  selectedDate: string = new Date().toISOString().split('T')[0];

  // ----When options load, set defaults ----
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && this.options) {

      if (!this.options.shifts.length) {
      console.log('No shifts found'); 
      }
      
      this.selectedMachine = this.options.machines[0] ?? '';
      this.selectedPart    = this.options.parts[0]     ?? '';
      this.selectedShift   = this.options.shifts[0]?.name
        || this.options.shifts[0]?.shift_name
        || '';
      this.emit();
    }
  }

  // -----Emit filter data ------
  emit(): void {
    if (!this.selectedMachine || !this.selectedPart || !this.selectedShift) {
      console.log('Filter incomplete');
      return;
    }

    this.filterChange.emit({
      machine: this.selectedMachine,
      part: this.selectedPart,
      shift: this.selectedShift,
      date: this.selectedDate
    });
  }

 
  //---change handlers-----
  onMachineChange(value: string): void {
    this.selectedMachine = value;
  }

  onPartChange(value: string): void {
    this.selectedPart = value;
  }

  onShiftChange(value: string): void {
    this.selectedShift = value;
  }

  // ----Format shift label: "Shift 1" + (6AM-2PM) -----
  shiftLabel(shift: ShiftOption & { shift_name?: string }): string {
    const fmt = (h: number) => {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const hr   = h % 12 === 0 ? 12 : h % 12;
      return `${hr}${ampm}`;
    };
    const shiftName = shift.name ?? shift.shift_name ?? '';
    return `${shiftName} (${fmt(shift.start_hour)}-${fmt(shift.end_hour)})`;
  }

}
