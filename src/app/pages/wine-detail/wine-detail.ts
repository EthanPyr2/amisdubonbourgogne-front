import { Component, RESPONSE_INIT, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CarteState } from '../../service/carte-state.service';
import { COLOR_LABELS, formatPrice, formatVolume } from '../../shared/format';
import { WineBottle } from '../../shared/wine-bottle';
import { WineCard } from '../../shared/wine-card/wine-card';
import { Seo } from '../../shared/seo.service';
import { Wine } from '../../model/wine.model';

@Component({
  imports: [RouterLink, WineBottle, WineCard],
  selector: 'app-wine-detail',
  styleUrl: './wine-detail.scss',
  templateUrl: './wine-detail.html',
})
export class WineDetail {
  private readonly state = inject(CarteState);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(Seo);
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  private readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: '',
  });

  protected readonly activeSlug = this.state.activeSlug;
  protected readonly loading = this.state.loading;
  protected readonly error = this.state.error;
  protected readonly wine = computed(() => this.state.wines().find((w) => w.slug === this.slug()) ?? null);

  protected readonly sameProducer = computed(() => {
    const wine = this.wine();
    if (!wine) return [];
    return this.state.wines()
      .filter((w) => w.producer === wine.producer && w.slug !== wine.slug)
      .slice(0, 4);
  });

  protected readonly colorLabels = COLOR_LABELS;
  protected readonly formatPrice = formatPrice;
  protected readonly formatVolume = formatVolume;

  constructor() {
    if (!this.state.wines().length) {
      this.state.load();
    }

    effect(() => {
      const wine = this.wine();
      if (wine) {
        this.updateSeo(wine);
        this.state.activeSlug.set(wine.slug);
      } else if (!this.loading() && !this.error() && this.responseInit) {
        this.responseInit.status = 404;
      }
    });
  }

  private updateSeo(wine: Wine): void {
    const name = [wine.appellation, wine.cuvee, wine.vintage].filter(Boolean).join(' ');
    const path = `/carte/${wine.slug}`;
    const minPrice = Math.min(...wine.formats.map((f) => f.price));
    const summary = `${name} de ${wine.producer} (${wine.region.name}), ${COLOR_LABELS[wine.color].toLowerCase()}. À partir de ${formatPrice(minPrice)} à la cave des amis du bon Bourgogne à Soiron.`;
    const description = wine.description
      ? wine.description.replace(/\s+/g, ' ').trim().slice(0, 155)
      : summary;

    this.seo.update({
      title: `${name} · ${wine.producer} · Les amis du bon Bourgogne`,
      description,
      path,
      image: wine.imageUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        brand: { '@type': 'Brand', name: wine.producer },
        category: COLOR_LABELS[wine.color],
        description: wine.description ?? summary,
        image: this.seo.absolute(wine.imageUrl ?? '/regions/cave.jpg'),
        url: this.seo.absolute(path),
        offers: wine.formats.map((format) => ({
          '@type': 'Offer',
          name: formatVolume(format.volumeCl),
          price: format.price.toFixed(2),
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
          url: this.seo.absolute(path),
        })),
      },
    });
  }
}
