import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { SponsorshipView } from '../../features/sponsorship/sponsorship-view';
import { TRANSLATIONS_ES } from '../../i18n/translations.es';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_ES.meta.sponsorshipTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_ES.meta.sponsorshipDescription }]
};

@Component({
  selector: 'app-es-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class EsSponsorshipPage {}
