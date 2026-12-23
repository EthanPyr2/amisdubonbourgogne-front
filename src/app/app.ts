import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ViewportScroller } from '@angular/common';
import { Router, RouterOutlet, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { Navbar } from './layout/navbar/navbar';
import { Footer } from './layout/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  template: `
    <app-navbar ngSkipHydration />
    <main>
      <router-outlet />
    </main>
    <app-footer />
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class App {
  constructor() {
    const router = inject(Router);
    const scroller = inject(ViewportScroller);
    let previousPath = '';

    router.events
      .pipe(
        filter((event): event is Scroll => event instanceof Scroll),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const path = router.url.split(/[?#]/)[0];
        const samePage = path === previousPath;
        previousPath = path;

        if (event.position) {
          scroller.scrollToPosition(event.position);
        } else if (!event.anchor && !samePage) {
          scroller.scrollToPosition([0, 0]);
        }
      });
  }
}
