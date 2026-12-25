import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { SponsorshipView } from '../features/sponsorship/sponsorship-view';
import { TRANSLATIONS_ES } from '../i18n/translations.es';

import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_ES.meta.sponsorshipTitle,
  TRANSLATIONS_ES.meta.sponsorshipDescription,
  '/patrocinio'
);

@Component({
  selector: 'app-es-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class EsSponsorshipPage {}
