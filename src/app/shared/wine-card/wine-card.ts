import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Wine } from '../../model/wine.model';
import { formatPrice } from '../format';
import { WineBottle } from '../wine-bottle';

@Component({
  imports: [RouterLink, WineBottle],
  selector: 'app-wine-card',
  styleUrl: './wine-card.scss',
  templateUrl: './wine-card.html',
})
export class WineCard {
  readonly wine = input.required<Wine>();

  protected readonly minPrice = computed(() => Math.min(...this.wine().formats.map((f) => f.price)));
  protected readonly formatPrice = formatPrice;
}
