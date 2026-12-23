import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CarteState } from '../../service/carte-state.service';
import { COLOR_LABELS, formatPrice, formatVolume } from '../../shared/format';
import { WineBottle } from '../../shared/wine-bottle';
import { WineCard } from '../../shared/wine-card/wine-card';

@Component({
  imports: [RouterLink, WineBottle, WineCard],
  selector: 'app-wine-detail',
  styleUrl: './wine-detail.scss',
  templateUrl: './wine-detail.html',
})
export class WineDetail {
  private readonly state = inject(CarteState);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);

  private readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: '',
  });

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
        this.title.setTitle(`${wine.appellation} · Les amis du bon Bourgogne`);
      }
    });
  }
}
