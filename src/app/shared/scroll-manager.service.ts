import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ViewportScroller } from '@angular/common';
import { NavigationEnd, NavigationStart, Router, Scroll } from '@angular/router';

interface ScrollTarget {
  position: [number, number] | null;
  anchor: string | null;
}

@Injectable({ providedIn: 'root' })
export class ScrollManager {
  private readonly scroller = inject(ViewportScroller);
  private readonly positions = new Map<number, [number, number]>();
  private currentId = 0;
  private restoredId: number | null = null;
  private previousPath = '';
  private target: ScrollTarget | null = null;

  constructor() {
    this.scroller.setHistoryScrollRestoration('manual');

    inject(Router).events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.positions.set(this.currentId, this.scroller.getScrollPosition());
        this.currentId = event.id;
        this.restoredId = event.navigationTrigger === 'popstate' ? (event.restoredState?.navigationId ?? null) : null;
      } else if (event instanceof NavigationEnd) {
        this.target = this.computeTarget(event.urlAfterRedirects);
      } else if (event instanceof Scroll) {
        this.apply();
      }
    });
  }

  apply(): void {
    const target = this.target;
    this.target = null;
    if (target?.position) {
      this.scroller.scrollToPosition(target.position, { behavior: 'instant' });
    } else if (target?.anchor) {
      this.scroller.scrollToAnchor(target.anchor);
    }
  }

  private computeTarget(url: string): ScrollTarget | null {
    const [path, fragment] = url.split('#');
    const pathname = path.split('?')[0];
    const samePage = pathname === this.previousPath;
    this.previousPath = pathname;

    const restored = this.restoredId !== null ? this.positions.get(this.restoredId) : undefined;
    if (restored) return { position: restored, anchor: null };
    if (fragment) return { position: null, anchor: fragment };
    if (samePage) return null;
    return { position: [0, 0], anchor: null };
  }
}
