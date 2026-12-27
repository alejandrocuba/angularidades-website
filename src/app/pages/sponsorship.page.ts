import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SponsorshipView } from '../features/sponsorship/sponsorship-view';
import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta = buildStaticRouteMeta(
  'Patrocinio | Angularidades Podcast',
  'Conecta tu marca con ingenieros, arquitectos y líderes técnicos de Angular en español.',
  '/sponsorship'
);

@Component({
  selector: 'app-root-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class RootSponsorshipPage {}
