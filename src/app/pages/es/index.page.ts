import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { ArchiveView } from '../../features/archive/archive-view';
import { TRANSLATIONS_ES } from '../../i18n/translations.es';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_ES.meta.homeTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_ES.meta.homeDescription }]
};

@Component({
  selector: 'app-es-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class EsHomePage {}
