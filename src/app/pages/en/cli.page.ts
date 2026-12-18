import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { CliView } from '../../features/cli/cli-view';
import { TRANSLATIONS_EN } from '../../i18n/translations.en';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_EN.meta.cliTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_EN.meta.cliDescription }]
};

@Component({
  selector: 'app-en-cli-page',
  imports: [CliView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cli-view />`
})
export default class EnCliPage {}
