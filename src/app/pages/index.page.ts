import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { ArchiveView } from '../features/archive/archive-view';
import { TRANSLATIONS_ES } from '../i18n/translations.es';

import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_ES.meta.homeTitle,
  TRANSLATIONS_ES.meta.homeDescription,
  '/'
);

@Component({
  selector: 'app-es-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class EsHomePage {}
