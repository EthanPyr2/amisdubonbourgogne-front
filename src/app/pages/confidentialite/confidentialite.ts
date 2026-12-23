import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Seo } from '../../shared/seo.service';

@Component({
  imports: [RouterLink],
  selector: 'app-confidentialite',
  styleUrl: '../../shared/legal-page.scss',
  templateUrl: './confidentialite.html',
})
export class Confidentialite {
  constructor() {
    inject(Seo).update({
      title: 'Confidentialité · Les amis du bon Bourgogne',
      description: 'Politique de confidentialité et utilisation des cookies sur le site des amis du bon Bourgogne.',
      path: '/confidentialite',
    });
  }
}
