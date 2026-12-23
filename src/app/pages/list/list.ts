import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { Wine, WineColor } from '../../model/wine.model';
import { CarteState, SortKey } from '../../service/carte-state.service';
import { COLOR_LABELS } from '../../shared/format';
import { WineCard } from '../../shared/wine-card/wine-card';
import { Seo } from '../../shared/seo.service';
import { groupWines, RegionGroup } from './group-wines';

const REGION_FILTERS = [
  { key: 'bourgogne', label: 'Bourgogne', slugs: ['bourgogne'] },
  { key: 'rhone', label: 'Rhône', slugs: ['vallee-du-rhone-nord', 'vallee-du-rhone-sud'] },
  { key: 'loire', label: 'Loire', slugs: ['loire'] },
] as const;
const KNOWN_SLUGS: string[] = REGION_FILTERS.flatMap((r) => [...r.slugs]);

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function minPrice(wine: Wine): number {
  return Math.min(...wine.formats.map((f) => f.price));
}

@Component({
  imports: [FormsModule, SelectModule, WineCard],
  selector: 'app-list',
  styleUrl: './list.scss',
  templateUrl: './list.html',
})
export class List {
  private readonly state = inject(CarteState);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly categoryOptions: { label: string; value: WineColor | null }[] = [
    { label: 'Toutes', value: null },
    ...(Object.entries(COLOR_LABELS) as [WineColor, string][]).map(([value, label]) => ({ label, value })),
  ];
  protected readonly sortOptions: { label: string; value: SortKey }[] = [
    { label: 'Région et catégorie', value: 'carte' },
    { label: 'Prix croissant', value: 'prix-asc' },
    { label: 'Prix décroissant', value: 'prix-desc' },
    { label: 'Nom', value: 'nom' },
  ];
  protected readonly regionButtons: { key: string | null; label: string }[] = [
    { key: null, label: 'Toutes les régions' },
    ...REGION_FILTERS.map((r) => ({ key: r.key, label: r.label })),
    { key: 'autres', label: 'Autres' },
  ];

  protected readonly search = this.state.search;
  protected readonly color = this.state.color;
  protected readonly sort = this.state.sort;
  protected readonly region = signal<string | null>(null);
  protected readonly featuredOnly = signal(false);
  private readonly featuredSlugs = this.state.featuredSlugs;

  protected readonly wines = this.state.wines;
  protected readonly loading = this.state.loading;
  protected readonly error = this.state.error;

  protected readonly filteredWines = computed(() => {
    const term = normalize(this.search().trim());
    const region = this.region();
    const filtered = this.wines().filter(
      (wine) =>
        (!this.color() || wine.color === this.color()) &&
        this.matchesRegion(wine, region) &&
        (!this.featuredOnly() || this.featuredSlugs().has(wine.slug)) &&
        (!term ||
          normalize([wine.appellation, wine.cuvee, wine.producer, wine.region.name, wine.grapes, wine.vintage].join(' ')).includes(term)),
    );
    switch (this.sort()) {
      case 'prix-asc':
        return [...filtered].sort((a, b) => minPrice(a) - minPrice(b));
      case 'prix-desc':
        return [...filtered].sort((a, b) => minPrice(b) - minPrice(a));
      case 'nom':
        return [...filtered].sort((a, b) => a.appellation.localeCompare(b.appellation, 'fr'));
      default:
        return filtered;
    }
  });

  protected readonly groups = computed<RegionGroup[]>(() => groupWines(this.filteredWines(), this.regionOrder()));

  private readonly regionOrder = computed(() => [...new Set(this.wines().map((w) => w.region.name))]);

  protected readonly totalWines = computed(() => this.filteredWines().length);
  protected readonly hasActiveFilters = computed(
    () =>
      !!this.search().trim() || !!this.color() || !!this.region() || this.featuredOnly() || this.sort() !== 'carte',
  );

  constructor() {
    inject(Seo).update({
      title: 'La carte des vins · Les amis du bon Bourgogne',
      description:
        'Toute la carte de la cave de Soiron : vins de Bourgogne, du Rhône et de la Loire, champagnes et découvertes, avec millésimes, formats et prix.',
      path: '/carte',
    });

    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.region.set(params.get('region'));
        this.featuredOnly.set(params.get('selection') === 'vedette');
      });

    this.state.load();

    let firstRun = true;
    effect(() => {
      this.search();
      this.color();
      this.sort();
      this.region();
      this.featuredOnly();
      if (firstRun) {
        firstRun = false;
        return;
      }
      untracked(() => this.scrollToResults());
    });
  }

  protected selectRegion(key: string | null): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { region: key },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected toggleFeatured(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { selection: this.featuredOnly() ? null : 'vedette' },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected readonly generatingPdf = signal(false);

  protected async downloadPdf(): Promise<void> {
    if (this.generatingPdf() || !this.wines().length) return;
    this.generatingPdf.set(true);
    try {
      const { downloadCartePdf } = await import('./carte-pdf');
      downloadCartePdf(groupWines(this.wines(), this.regionOrder()));
    } catch (err) {
      console.error('Échec de la génération du PDF', err);
    } finally {
      this.generatingPdf.set(false);
    }
  }

  private readonly results = viewChild.required<ElementRef<HTMLElement>>('results');

  private scrollToResults(): void {
    const element = this.results().nativeElement;
    if (element.getBoundingClientRect().top < 0) {
      element.scrollIntoView({ block: 'start' });
    }
  }

  protected readonly pageSize = 12;

  protected visibleCount(region: string, category: string): number {
    if (this.search().trim()) return Infinity;
    return this.state.visibleCounts().get(`${region}|${category}`) ?? this.pageSize;
  }

  protected showMore(region: string, category: string): void {
    const key = `${region}|${category}`;
    this.state.visibleCounts.update((counts) =>
      new Map(counts).set(key, (counts.get(key) ?? this.pageSize) + this.pageSize),
    );
  }

  protected resetFilters(): void {
    this.search.set('');
    this.color.set(null);
    this.sort.set('carte');
    this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
  }

  private matchesRegion(wine: Wine, key: string | null): boolean {
    if (!key) return true;
    if (key === 'autres') return !KNOWN_SLUGS.includes(wine.region.slug);
    const filter = REGION_FILTERS.find((r) => r.key === key);
    return filter ? (filter.slugs as readonly string[]).includes(wine.region.slug) : true;
  }
}
