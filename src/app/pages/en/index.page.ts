import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { ArchiveView } from '../../features/archive/archive-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  TRANSLATIONS_EN.meta.homeTitle,
  TRANSLATIONS_EN.meta.homeDescription,
  '/en'
);

@Component({
  selector: 'app-en-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class EnHomePage {}
