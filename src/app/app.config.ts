import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideFileRouter } from '@analogjs/router';
import {
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions
} from '@angular/router';
import { inject } from '@angular/core';
import { EpisodeTransitionState } from './ui/view-transition/episode-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideFileRouter(
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'disabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          const fromPath = from.url.map((s) => s.path).join('/');
          const toPath = to.url.map((s) => s.path).join('/');
          if (fromPath === toPath) {
            transition.skipTransition();
            return;
          }
          const episodeTransition = inject(EpisodeTransitionState);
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
