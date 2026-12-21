import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { LanguageStore } from '../i18n/language';

export const routeMeta: RouteMeta = {
  canActivate: [
    () => {
      const router = inject(Router);
      const lang = inject(LanguageStore);
      const target = lang.detectPreferredLocale();
      lang.setLocale(target, false);
      return router.createUrlTree([lang.routeFor('home', undefined, target)]);
    }
  ]
};

@Component({
  selector: 'app-root-redirect-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ''
})
export default class RootRedirectPage {}
