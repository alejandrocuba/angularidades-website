import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { AboutView } from '../../features/about/about-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_EN.meta.aboutTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_EN.meta.aboutDescription }]
};

@Component({
  selector: 'app-en-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class EnAboutPage {}
