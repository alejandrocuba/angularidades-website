import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { SponsorshipView } from '../../features/sponsorship/sponsorship-view';
import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  () => $localize`:@@metaSponsorshipTitle:Patrocinio | Angularidades Podcast`,
  () =>
    $localize`:@@metaSponsorshipDescription:Conecta tu marca con ingenieros, arquitectos y líderes técnicos de Angular en español.`,
  '/sponsorship'
);

@Component({
  selector: 'app-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class SponsorshipPage {}
