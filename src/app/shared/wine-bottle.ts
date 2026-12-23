import { Component, computed, input } from '@angular/core';
import { WineColor } from '../model/wine.model';
import { CAPSULE_COLORS } from './format';

@Component({
  selector: 'app-wine-bottle',
  host: { class: 'block max-w-full' },
  template: `
    @if (imageUrl(); as src) {
      <img class="h-full max-w-full object-contain mix-blend-multiply" [src]="src" alt="" loading="lazy" />
    } @else {
    <svg class="h-full drop-shadow-xl" viewBox="0 0 60 200" aria-hidden="true">
      <path d="M24 0h12v58c0 10 14 18 14 34v100a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V92c0-16 14-24 14-34z" fill="#1c1c1c" />
      <rect x="24" y="0" width="12" height="34" rx="2" [attr.fill]="capsule()" />
      <rect x="13" y="112" width="34" height="50" rx="2" fill="#f4efe6" />
      <rect x="19" y="122" width="22" height="2.5" [attr.fill]="capsule()" />
      <rect x="17" y="130" width="26" height="1.5" fill="#9a9a9a" />
      <rect x="21" y="135" width="18" height="1.5" fill="#9a9a9a" />
      <rect x="23" y="150" width="14" height="1.5" fill="#9a9a9a" />
      <rect x="15" y="96" width="3" height="92" rx="1.5" fill="#fff" opacity=".1" />
    </svg>
    }
  `,
})
export class WineBottle {
  readonly color = input.required<WineColor>();
  readonly imageUrl = input<string | null>(null);

  protected readonly capsule = computed(() => CAPSULE_COLORS[this.color()]);
}
