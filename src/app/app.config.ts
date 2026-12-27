import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withI18nSupport
} from '@angular/platform-browser';
import { provideFileRouter } from '@analogjs/router';
import { provideI18n } from '@analogjs/router/i18n';
import { injectLocale } from '@analogjs/router/tokens';
import {
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions
} from '@angular/router';
import loadTranslations from '../i18n';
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
    provideI18n({ loader: loadTranslations }),
    {
      provide: LOCALE_ID,
      useFactory: () => injectLocale() ?? 'es'
    },
    provideClientHydration(withEventReplay(), withI18nSupport())
  ]
};
