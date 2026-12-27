import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AboutView } from '../features/about/about-view';
import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta = buildStaticRouteMeta(
  'Acerca de | Angularidades Podcast',
  'Historia de Angularidades, su creador Alejandro Cuba Ruiz y el stack técnico detrás del podcast.',
  '/acerca'
);

@Component({
  selector: 'app-root-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class RootAboutPage {}
