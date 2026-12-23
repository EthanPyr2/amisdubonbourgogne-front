import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Wine } from '../../model/wine.model';
import { formatPrice } from '../format';
import { WineBottle } from '../wine-bottle';
import { CarteState } from '../../service/carte-state.service';

@Component({
  imports: [RouterLink, WineBottle],
  selector: 'app-wine-card',
  styleUrl: './wine-card.scss',
  templateUrl: './wine-card.html',
  host: { class: 'reveal' },
})
export class WineCard {
  private readonly state = inject(CarteState);

  readonly wine = input.required<Wine>();

  protected readonly active = computed(() => this.state.activeSlug() === this.wine().slug);

  protected markActive(): void {
    this.state.activeSlug.set(this.wine().slug);
  }

  protected readonly minPrice = computed(() => Math.min(...this.wine().formats.map((f) => f.price)));
  protected readonly formatPrice = formatPrice;
}
