import { Component, OnInit ,inject, DestroyRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChangeDetectorRef } from '@angular/core';
import { forkJoin } from 'rxjs';

import { Header } from '../condition-list/header/header';
import { Router } from '@angular/router';
import { Filter,ConditionFilterOptions } from '../condition-list/filter/filter';
import { Auth,ConditionResponse,ChartPoint,Violation } from '../../../../app/auth/service/auth';
import { Graph } from '../condition-list/graph/graph';
import { Table } from '../condition-list/table/table';
import { Temp } from '../condition-list/temp/temp';

@Component({
  selector: 'app-condition',
  imports: [CommonModule,Header,Filter,Graph,Table,Temp],
  templateUrl: './condition.html',
  styleUrl: './condition.css',
  standalone:true,
})


export class Condition implements OnInit {
 
  private auth = inject(Auth);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  // ---- Passed as [options] to Filter child --------
  // Shape must match ConditionFilterOptions from filter.ts
  filterOptions: ConditionFilterOptions | null = null;
  isLoggingOut = false;
 
  // ---Active filter state (set by Filter's (filterChange) output)---
  activeFilters: {
    machine:   string;
    parameter: string;
    shift:     string;
    date:      string;
  } | null = null;
 
  // --- UI state ----------
  loading:  boolean       = false;
  errorMsg: string | null = null;
 
  // ----Data passed down to child components -----
 
  // --Temp component (parameter info cards)----
  paramInfo: {
    name:        string;
    unit:        string;
    upper_limit: number;
    lower_limit: number;
  } | null = null;
 
  highestValue: number = 0;
  lowestValue:  number = 0;
 
  // --Graph component----
  chartData:  ChartPoint[] = [];
  upperLimit: number       = 0;
  lowerLimit: number       = 0;
 
  // --Table component----
  violations: Violation[] = [];

 ngOnInit(): void {
   this.loadFilters();
 } 
  

 loadFilters(): void {
    this.loading = true;
 
    forkJoin({
      machines:   this.auth.getConditionMachines(),
      shifts:     this.auth.getConditionShifts(),
      parameters: this.auth.getConditionParameters(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
 
          // ── Build the ConditionFilterOptions object Filter expects ──
          this.filterOptions = {
            /*----Backend---
            machines:   res.machines.machines? . map((m: any) => m.machine_name)  || [],
            parameters: res.parameters.parameters? . map((p: any) => p.parameter_name)  || [],
            shifts:     res.shifts.shifts                                              || [],-----*/

            // shifts shape: [{ shift_name, start_hour, end_hour }]
            // Filter's shiftLabel() and ngOnChanges already handle defaults + emit

            machines:   res.machines.machines   || [],
            parameters: res.parameters.parameters || [],
            shifts:     res.shifts.shifts       || [],
          };
 
          // Filter's ngOnChanges fires when [options] arrives →
          // sets its own defaults → emits (filterChange) →
          // onFilterChange() below is called automatically.
 
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMsg = 'Failed to load filters.';
          this.loading  = false;
        },
      });
  }

  loadConditionData(): void {
    if (!this.activeFilters) return;
 
    this.loading  = true;
    this.errorMsg = null;
 
    // reset previous data while loading
    this.paramInfo  = null;
    this.chartData  = [];
    this.violations = [];
 
    this.auth.getConditionData(this.activeFilters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: ConditionResponse) => {
 
          // → Temp component
          this.paramInfo    = res.parameter;
          this.highestValue = res.highest_value;
          this.lowestValue  = res.lowest_value;
 
          // → Graph component
          this.chartData  = res.chart;
          this.upperLimit = res.parameter.upper_limit;
          this.lowerLimit = res.parameter.lower_limit;
 
          // → Table component
          this.violations = res.violations;
 
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;
 
          if (err.status === 404 && err.error?.message) {
            this.errorMsg = err.error.message;
          } else {
            this.errorMsg = 'Failed to load condition data.';
          }
        },
      });
  }
  
   onFilterChange(filters: {
    machine:   string;
    parameter: string;
    shift:     string;
    date:      string;
  }): void {
    this.activeFilters = filters;
    this.loadConditionData();
  }
 
  // ----Dismiss error banner -----
  closeError(): void {
    this.errorMsg = null;
  }

  onLogout(): void {
    this.isLoggingOut = true;
  }
 
}
