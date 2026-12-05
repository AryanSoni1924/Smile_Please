import { Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SmileAnalysis, UploadService } from '../../core/services/upload.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private uploadService = inject(UploadService);
  private readonly apiBase = environment.apiBaseUrl;

  analyses: SmileAnalysis[] = [];
  loading = true;

  ngOnInit(): void {
    this.uploadService.getHistory().pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (res) => this.analyses = [...(res.data ?? [])].sort((a, b) => b.id - a.id),
      error: () => this.analyses = []
    });
  }

  get total(): number {
    return this.analyses.length;
  }

  get averageScore(): number | null {
    if (!this.total) {
      return null;
    }
    return this.analyses.reduce((sum, item) => sum + item.score, 0) / this.total;
  }

  get bestScore(): number | null {
    return this.total ? Math.max(...this.analyses.map((item) => item.score)) : null;
  }

  get latestScore(): number | null {
    return this.total ? this.analyses[0].score : null;
  }

  imageUrl(path: string): string {
    return /^https?:\/\//.test(path) ? path : `${this.apiBase}${path}`;
  }

  // ---- Presentation helpers (view only) ----

  readonly chartWidth = 640;
  readonly chartHeight = 200;
  private readonly chartPadX = 16;
  private readonly chartPadY = 14;
  private readonly trendLimit = 12;

  get latest(): SmileAnalysis | null {
    return this.total ? this.analyses[0] : null;
  }

  /** mint = high happiness, lavender = moderate, peach = low */
  tone(score: number): 'high' | 'mid' | 'low' {
    return score >= 7 ? 'high' : score >= 4 ? 'mid' : 'low';
  }

  toneLabel(score: number): string {
    return { high: 'High happiness', mid: 'Moderate happiness', low: 'Low happiness' }[this.tone(score)];
  }

  /** Most recent analyses in chronological order, plotted on the score trend chart. */
  get trendPoints(): { x: number; y: number; item: SmileAnalysis }[] {
    const items = this.analyses.slice(0, this.trendLimit).reverse();
    const n = items.length;
    const innerW = this.chartWidth - this.chartPadX * 2;
    const innerH = this.chartHeight - this.chartPadY * 2;

    return items.map((item, i) => ({
      x: n === 1 ? this.chartWidth / 2 : this.chartPadX + (i * innerW) / (n - 1),
      y: this.chartPadY + (1 - Math.min(Math.max(item.score, 0), 10) / 10) * innerH,
      item
    }));
  }

  get trendLine(): string {
    const pts = this.trendPoints;
    if (pts.length < 2) {
      return '';
    }
    return pts.reduce((d, p, i) => {
      if (i === 0) {
        return `M${p.x},${p.y}`;
      }
      const prev = pts[i - 1];
      const midX = (prev.x + p.x) / 2;
      return `${d} C${midX},${prev.y} ${midX},${p.y} ${p.x},${p.y}`;
    }, '');
  }

  get trendArea(): string {
    const pts = this.trendPoints;
    if (pts.length < 2) {
      return '';
    }
    const base = this.chartHeight - this.chartPadY;
    return `${this.trendLine} L${pts[pts.length - 1].x},${base} L${pts[0].x},${base} Z`;
  }

  /** Show times instead of dates when every plotted analysis happened on the same day. */
  get trendLabelFormat(): string {
    const days = new Set(this.trendPoints.map((p) => new Date(p.item.created_at).toDateString()));
    return days.size <= 1 ? 'h:mm a' : 'MMM d';
  }

  showTrendLabel(index: number): boolean {
    const n = this.trendPoints.length;
    if (n <= 6) {
      return true;
    }
    return index === 0 || index === n - 1 || index === Math.floor((n - 1) / 2);
  }
}
