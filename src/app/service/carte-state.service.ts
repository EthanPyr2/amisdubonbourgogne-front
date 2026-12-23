import { inject, Injectable, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Wine, WineColor } from '../model/wine.model';
import { WinePublicService } from './winePublic.service';

export type SortKey = 'carte' | 'prix-asc' | 'prix-desc' | 'nom';

@Injectable({ providedIn: 'root' })
export class CarteState {
  private readonly winePublicService = inject(WinePublicService);

  readonly search = signal('');
  readonly color = signal<WineColor | null>(null);
  readonly sort = signal<SortKey>('carte');
  readonly visibleCounts = signal<ReadonlyMap<string, number>>(new Map());
  readonly activeSlug = signal<string | null>(null);

  readonly wines = signal<Wine[]>([]);
  readonly featuredSlugs = signal<ReadonlySet<string>>(new Set());
  readonly loading = signal(true);
  readonly error = signal(false);

  load(): void {
    if (!this.wines().length) {
      this.loading.set(true);
    }
    this.error.set(false);
    forkJoin({ all: this.winePublicService.list(), featured: this.winePublicService.listFeatured() }).subscribe({
      next: ({ all, featured }) => {
        this.wines.set(all);
        this.featuredSlugs.set(new Set(featured.map((w) => w.slug)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set(!this.wines().length);
        this.loading.set(false);
      },
    });
  }
}
