import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { SponsorshipView } from '../../features/sponsorship/sponsorship-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_EN.meta.sponsorshipTitle,
  TRANSLATIONS_EN.meta.sponsorshipDescription,
  '/en/sponsorship'
);

@Component({
  selector: 'app-en-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class EnSponsorshipPage {}
