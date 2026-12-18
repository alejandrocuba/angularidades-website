import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { SponsorshipView } from '../../features/sponsorship/sponsorship-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_EN.meta.sponsorshipTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_EN.meta.sponsorshipDescription }]
};

@Component({
  selector: 'app-en-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class EnSponsorshipPage {}
