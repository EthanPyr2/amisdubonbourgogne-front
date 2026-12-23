import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../../shared/seo.service';

@Component({
  imports: [RouterLink],
  selector: 'app-mentions-legales',
  styleUrl: '../../shared/legal-page.scss',
  templateUrl: './mentions-legales.html',
})
export class MentionsLegales {
  constructor() {
    inject(Seo).update({
      title: 'Mentions légales · Les amis du bon Bourgogne',
      description: 'Mentions légales du site des amis du bon Bourgogne, cave à vins indépendante à Soiron.',
      path: '/mentions-legales',
    });
  }
}
