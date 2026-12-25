import { Component,OnInit ,inject, DestroyRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChangeDetectorRef } from '@angular/core';
import { forkJoin ,Observable,of,map} from 'rxjs';

import { Header } from '../oee-listing/header/header';
import { Filter } from '../oee-listing/filter/filter';
import { Cards } from '../oee-listing/cards/cards';
import { Downtime } from '../oee-listing/downtime/downtime';
import { Stats } from '../oee-listing/stats/stats';

import { Auth,
         FilterOptions,
         DashboardCards,
         DashboardCharts,
         DowntimeRecord,
         DashboardResponse
 } from '../../../../app/auth/service/auth';


@Component({
  selector: 'app-oee',
  imports: [CommonModule,Header,Filter,Cards,Downtime,Stats],
  templateUrl: './oee.html',
  styleUrl: './oee.css',
  standalone: true,
})

export class Oee implements OnInit{

  private auth = inject(Auth);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  selectedDowntime: DowntimeRecord | null = null;
  selectedDate: string = new Date().toISOString().split('T')[0];
  showPopup = false;
  successMsg: string | null = null;

   // ── State UI ────────
  filterOptions: FilterOptions | null = null;  
  cards:         DashboardCards | null = null;
  charts:        DashboardCharts | null = null;
  downtimeList:  DowntimeRecord[] = [];

  loading:       boolean = false;
  errorMsg:      string | null = null;
 
  // DashboardMeta has no status field → hardcoded default
  status: 'RUNNING' | 'STOPPED' = 'RUNNING';


  activeFilters: {
    machine: string;
    part: string;
    shift: string;
    date: string;
  } | null = null;

  // ── Lifecycle ─────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadFilters();
  }

  
  // ── Load Filters (machines, parts, shifts) ─────────────
  /*loadFilters(): void {
    this.loading = true;
    forkJoin({
      machines: this.auth.getOEEMachines(),
      parts: this.auth.getOEEParts(),
      shifts: this.auth.getOEEShifts()
    })
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (res: any) => {
        const rawMachines = Array.isArray(res.machines)
          ? res.machines
          : (Array.isArray(res.machines?.machines) ? res.machines.machines : []);
        const machines = rawMachines.map((m: any) =>
          typeof m === 'string' ? m : (m?.machine_name ?? '')
        ).filter(Boolean);

        const rawParts = Array.isArray(res.parts)
          ? res.parts
          : (Array.isArray(res.parts?.parts) ? res.parts.parts : []);
        const parts = rawParts.map((p: any) =>
          typeof p === 'string' ? p : (p?.part_name ?? '')
        ).filter(Boolean);

        const rawShifts = Array.isArray(res.shifts)
          ? res.shifts
          : (Array.isArray(res.shifts?.shifts) ? res.shifts.shifts : []);
        const shifts = rawShifts.map((s: any) => ({
          name: s?.name ?? s?.shift_name ?? '',
          start_hour: s?.start_hour ?? 0,
          end_hour: s?.end_hour ?? 0
        })).filter((s: any) => s.name);

        console.log('OEE filter raw response:', res);
        console.log('OEE filter normalized:', { machines, parts, shifts });

        this.filterOptions = {
          machines,
          parts,
          shifts,
        };

        // Auto-select first values (important!)
        if (this.filterOptions.machines.length && this.filterOptions.parts.length && this.filterOptions.shifts.length) {
          this.activeFilters = {
            machine: this.filterOptions.machines[0],
            part: this.filterOptions.parts[0],
            shift: this.filterOptions.shifts[0]?.name || '',
            date: this.selectedDate
          };

          this.loadDashboard(); // auto load data
        }

        this.loading = false;
        this.cdr.detectChanges();
       
      },
      error: () => {
        this.errorMsg = 'Failed to load filters.';
      }
    });
  }*/


  loadFilters(): void {

  this.loading = true;

  this.auth.getFilterOptions()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (options) => {

        console.log(options);

        this.filterOptions = options;

        this.activeFilters = {
          machine: options.machines[0],
          part: options.parts[0],
          shift: options.shifts[0].name,
          date: this.selectedDate
        };

        this.loading = false;

        this.loadDashboard();
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load filters.';
      }
    });

}

  // ── Load Dashboard ───────────────────────
  loadDashboard(): void {
    if (!this.activeFilters) return;

    this.loading = true;
    this.errorMsg = null;
    this.cards = null;
    this.charts = null;
    this.downtimeList = [];

    console.log('Sending filters:', this.activeFilters);
    
    this.auth.getDashboard(this.activeFilters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: DashboardResponse) => {
          this.cards = (res.cards && Object.keys(res.cards).length > 0) ? res.cards: null;
          this.charts = (res.charts && Object.keys(res.charts).length >0) ? res.charts:null;
          this.downtimeList = res.downtime;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loading = false;

          if (err.status === 404 && err.error?.error) {
            this.errorMsg = err.error.error;
          } else {
            this.errorMsg = 'Failed to load dashboard.';
          }
        }
      });
  }

  // ── Child Event Handlers ──────────────────────────────────────────
   onFilterChange(filters: {
    machine: string;
    part: string;
    shift: string;
    date: string;
  }): void {
    this.activeFilters = filters;
    this.loadDashboard();
   }

  closeError(): void {
    this.errorMsg = null;
  }
  
}
