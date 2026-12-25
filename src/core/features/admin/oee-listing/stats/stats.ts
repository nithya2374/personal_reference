import { Component,Input,OnChanges,ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, DoughnutController, ArcElement, Tooltip } from 'chart.js';


Chart.register(DoughnutController, ArcElement, Tooltip);

export interface DashboardCharts {
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}

@Component({
  selector: 'app-stats',
  imports: [CommonModule],
  templateUrl: './stats.html',
  styleUrl: './stats.css',
  standalone:true,
  encapsulation: ViewEncapsulation.None
})

export class Stats implements OnChanges{

  @Input() data: DashboardCharts | null = null;
  @Input() loading: boolean = false;

  ngOnChanges() {
     if (!this.data) return;

     queueMicrotask(() => 
        this.renderCharts()
     );
  }

  renderCharts() {
    if (!this.data) return;

    this.createChart('availabilityChart', this.data.availability);
    this.createChart('performanceChart', this.data.performance);
    this.createChart('qualityChart', this.data.quality);
    this.createChart('oeeChart', this.data.oee);
  }

  getColor(value: number): string {
    if (value >= 85) return '#22c55e'; // green
    if (value >= 60) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  }

  createChart(canvasId: string, value: number) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    const existingChart = Chart.getChart(canvas);
    if (existingChart) {
      existingChart.destroy(); // prevent duplicate charts
    }

    // ensure value is between 0–100
    const safeValue = Math.max(0, Math.min(100, value));

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        datasets: [
          {
            data: [safeValue, 100 - safeValue],
            backgroundColor: [this.getColor(value), '#e5e7eb'],
            borderWidth: 0
          }
        ]
      },
      options: {
        cutout: '70%',
        plugins: {
          tooltip: { enabled: false }
        }
      }
    });
  }

   // cleanup on destroy 
  ngOnDestroy() {
    Object.values(Chart.instances).forEach((chart: any) => chart.destroy());
  }
}
