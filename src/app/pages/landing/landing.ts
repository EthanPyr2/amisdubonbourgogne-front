import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Wine } from '../../model/wine.model';
import { WinePublicService } from '../../service/winePublic.service';
import { WineBottle } from '../../shared/wine-bottle';
import { Seo } from '../../shared/seo.service';
import { CarteState } from '../../service/carte-state.service';

interface Terroir {
  title: string;
  tagline: string;
  image: string;
  queryParams: Record<string, string>;
}

@Component({
  imports: [RouterLink, WineBottle],
  selector: 'app-landing',
  styleUrl: './landing.scss',
  templateUrl: './landing.html',
})
export class Landing {
  private readonly winePublicService = inject(WinePublicService);

  protected readonly activeSlug = inject(CarteState).activeSlug;
  protected readonly spotlight = signal<Wine[]>([]);
  protected readonly loading = signal(true);

  protected readonly terroirs: Terroir[] = [
    { title: 'Bourgogne', tagline: 'La finesse et l’élégance du pinot noir et du chardonnay.', image: '/regions/bourgogne.jpg', queryParams: { region: 'bourgogne' } },
    { title: 'Vallée du Rhône', tagline: 'La générosité et le caractère des grandes syrah et grenache.', image: '/regions/rhone.jpg', queryParams: { region: 'rhone' } },
    { title: 'Loire', tagline: 'La fraîcheur et la diversité, du sauvignon au cabernet franc.', image: '/regions/loire.jpg', queryParams: { region: 'loire' } },
    { title: 'Nos découvertes', tagline: 'Les coups de cœur du moment, choisis par Gerard Mostert.', image: '/regions/cave.jpg', queryParams: { selection: 'vedette' } },
  ];

  constructor() {
    inject(Seo).update({
      title: 'Les amis du bon Bourgogne · Caviste indépendant à Soiron',
      description:
        'Cave à vins indépendante à Soiron : une sélection de vins de Bourgogne, du Rhône et de la Loire choisie par Gerard Mostert. Découvrez la carte et les conseils de la cave.',
      path: '/',
    });

    forkJoin({
      featured: this.winePublicService.listFeatured(),
      all: this.winePublicService.list(),
    }).subscribe({
      next: ({ featured, all }) => {
        const others = all.filter((wine) => !featured.some((f) => f.slug === wine.slug));
        this.spotlight.set([...featured, ...others].slice(0, 3));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected minPrice(wine: Wine): number {
    return Math.min(...wine.formats.map((f) => f.price));
  }

  protected formatPrice(price: number): string {
    return price.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' });
  }
}
