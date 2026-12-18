import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { ArchiveView } from '../../features/archive/archive-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_EN.meta.homeTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_EN.meta.homeDescription }]
};

@Component({
  selector: 'app-en-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class EnHomePage {}
