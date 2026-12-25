import { Component, OnChanges,Input,Output, EventEmitter,SimpleChanges} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ConditionFilterOptions {
  machines:   string[];
  parameters: string[];
  shifts:     ShiftOption[];
}

export interface ShiftOption {
  shift_name:  string;
  start_hour: number;
  end_hour:   number;
}

@Component({
  selector: 'app-filter',
  imports: [CommonModule, FormsModule],
  templateUrl: './filter.html',
  styleUrl: './filter.css',
  standalone:true,
})

export class Filter {

   @Input() options: ConditionFilterOptions | null = null;

   @Output() filterChange = new EventEmitter<{
       machine: string;
       parameter: string;
       shift: string;
       date: string;
    }>();

  selectedMachine:   string  = '';
  selectedParameter: string  = '';
  selectedShift:     string  = '';
  //Default = today
  selectedDate: string = new Date().toISOString().split('T')[0];

  // ----When options load, set defaults ----
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && this.options) {

      if (!this.options.shifts.length) {
        console.log('No shifts found'); 
      }
      
      this.selectedMachine = this.options.machines[0] ?? '';
      this.selectedParameter    = this.options.parameters[0]     ?? '';
      this.selectedShift   = this.options.shifts[0]?.shift_name ?? '';
      this.emit();
    }
  }

  // -----Emit filter data ------
  emit(): void {
    if (!this.selectedMachine || !this.selectedParameter|| !this.selectedShift) {
      console.log('Filter incomplete');
      return;
    }

    this.filterChange.emit({
      machine: this.selectedMachine,
      parameter: this.selectedParameter,
      shift: this.selectedShift,
      date: this.selectedDate
    });
  }

  //---change handlers-----
    onMachineChange(value: string): void {
      this.selectedMachine = value;
    }
  
    onParameterChange(value: string): void {
      this.selectedParameter = value;
    }
  
    onShiftChange(value: string): void {
      this.selectedShift = value;
    }
  
    // ----Format shift label: "Shift 1" + (6AM-2PM) -----
    shiftLabel(shift:ShiftOption): string {
      const fmt = (h: number) => {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hr   = h % 12 === 0 ? 12 : h % 12;
        return `${hr}${ampm}`;
      };
      return `${shift.shift_name} (${fmt(shift.start_hour)}-${fmt(shift.end_hour)})`;
    }
  
}
