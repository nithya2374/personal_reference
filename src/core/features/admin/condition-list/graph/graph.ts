import { Component,Input,OnChanges,SimpleChanges,ViewChild,ElementRef,AfterViewInit,OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

export interface ChartPoint {
  time:  string;  // '08:00'
  value: number;  // 45.5
}

// Register only what we need (tree-shakeable)
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler
);

@Component({
  selector: 'app-graph',
  imports: [CommonModule],
  templateUrl: './graph.html',
  styleUrl: './graph.css',
  standalone:true,
})


export class Graph implements AfterViewInit,OnChanges,OnDestroy {
   
  @Input() loading:       boolean      = false;
  @Input() chartData:     ChartPoint[] = [];
  @Input() upperLimit:    number       = 0;
  @Input() lowerLimit:    number       = 0;
  @Input() parameterName: string       = '';
 
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
 
  private chart: Chart | null = null;
  private viewReady            = false;
 
  // ----true only when not loading AND data exists ------
  get hasData(): boolean {
    return !this.loading && this.chartData.length > 0;
  }
 
  // --------Lifecycle ----------
  ngAfterViewInit(): void {
    this.viewReady = true;
    if (this.hasData) this.renderChart();
  }
 
  ngOnChanges(changes: SimpleChanges): void {
    if (!this.viewReady) return;
 
    const relevant = changes['chartData'] || changes['upperLimit'] || changes['lowerLimit'];
    if (relevant) {
      // slight delay so @if block renders the canvas before we grab it
      setTimeout(() => this.renderChart(), 0);
    }
  }
 
  ngOnDestroy(): void {
    this.chart?.destroy();
  }
 
  // -----Build / rebuild Chart.js instance------
  private renderChart(): void {
    if (!this.hasData || !this.chartCanvas?.nativeElement) return;
 
    this.chart?.destroy();
 
    const labels         = this.chartData.map(d => d.time);
    const values         = this.chartData.map(d => d.value);
    const upperFlat      = this.chartData.map(() => this.upperLimit);
    const lowerFlat      = this.chartData.map(() => this.lowerLimit);
 
    // Y-axis padding: 10% above upper limit, floor at 0
    const maxVal  = Math.max(...values, this.upperLimit);
    const yMax    = Math.ceil(maxVal * 1.15);
 
    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          
           // ---- Main data line ----
          {
            label:              this.parameterName || 'Value',
            data:               values,
            borderColor:        '#7950f2',
            backgroundColor:    'rgba(121, 80, 242, 0.06)',
            borderWidth:        2,
            pointBackgroundColor: '#ffffff',
            pointBorderColor:   '#7950f2',
            pointBorderWidth:   2,
            pointRadius:        5,
            pointHoverRadius:   7,
            tension:            0,
            fill:               false,
            order:              1,
          },
 
          // ---- Upper limit dashed line ----
          {
            label:       'Upper Limit',
            data:        upperFlat,
            borderColor: '#e03131',
            borderWidth: 1.5,
            borderDash:  [6, 4],
            pointRadius: 0,
            fill:        false,
            order:       2,
          },
 
          // ---- Lower limit dashed line ----
          {
            label:       'Lower Limit',
            data:        lowerFlat,
            borderColor: '#1971c2',
            borderWidth: 1.5,
            borderDash:  [6, 4],
            pointRadius: 0,
            fill:        false,
            order:       3,
          },
        ],
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        interaction: {
          mode:      'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display:  true,
            position: 'bottom',
            labels: {
              boxWidth:   12,
              boxHeight:  2,
              padding:    20,
              font: { size: 12 },
              color:      '#495057',
            },
          },
          tooltip: {
            backgroundColor: '#ffffff',
            titleColor:      '#212529',
            bodyColor:       '#495057',
            borderColor:     '#e9ecef',
            borderWidth:     1,
            padding:         10,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}`,
            },
          },
        },
        scales: {
          x: {
            grid: {
              color:     'rgba(0,0,0,0.05)',
              lineWidth: 1,
            },
            ticks: {
              color:    '#868e96',
              font: { size: 11 },
              maxRotation: 0,
            },
            border: { dash: [4, 4] },
          },
          y: {
            min: 0,
            max: yMax,
            grid: {
              color:     'rgba(0,0,0,0.05)',
              lineWidth: 1,
            },
            ticks: {
              color:     '#868e96',
              font: { size: 11 },
              stepSize:  25,
            },
            border: { dash: [4, 4] },
          },
        },
      },
    });
  }

}
