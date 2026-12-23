import { DOCUMENT, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';
import { ScrollManager } from './scroll-manager.service';

function leafPath(snapshot: ActivatedRouteSnapshot): string {
  let leaf = snapshot;
  while (leaf.firstChild) {
    leaf = leaf.firstChild;
  }
  return leaf.pathFromRoot.flatMap((route) => route.url.map((segment) => segment.path)).join('/');
}

export function onViewTransitionCreated({ transition, from, to }: ViewTransitionInfo): void {
  const reducedMotion = inject(DOCUMENT).defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || leafPath(from) === leafPath(to)) {
    transition.skipTransition();
    return;
  }
  const scrollManager = inject(ScrollManager);
  transition.updateCallbackDone.then(() => scrollManager.apply());
}
