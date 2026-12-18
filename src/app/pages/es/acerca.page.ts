import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { AboutView } from '../../features/about/about-view';
import { TRANSLATIONS_ES } from '../../i18n/translations.es';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_ES.meta.aboutTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_ES.meta.aboutDescription }]
};

@Component({
  selector: 'app-es-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class EsAboutPage {}
