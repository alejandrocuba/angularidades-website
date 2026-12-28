import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideFileRouter } from '@analogjs/router';
import {
  ActivatedRouteSnapshot,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions
} from '@angular/router';
import { EpisodeTransitionState } from './ui/view-transition/episode-transition';

function collectSnapshotPath(root: ActivatedRouteSnapshot): string {
  const segments: string[] = [];
  let current: ActivatedRouteSnapshot | null = root;
  while (current) {
    for (const seg of current.url) {
      if (seg.path) segments.push(seg.path);
    }
    current = current.firstChild;
  }
  return segments.join('/');
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideFileRouter(
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'disabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          const episodeTransition = inject(EpisodeTransitionState);
          const fromPath = collectSnapshotPath(from);
          const toPath = collectSnapshotPath(to);
          if (fromPath === toPath) {
            episodeTransition.clear();
            transition.skipTransition();
            return;
          }
          void transition.finished.finally(() => episodeTransition.clear());
        }
      })
    ),
    {
      provide: LOCALE_ID,
      useValue: 'es'
    },
    provideClientHydration(withEventReplay())
  ]
};
