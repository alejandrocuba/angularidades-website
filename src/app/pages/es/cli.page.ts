import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { CliView } from '../../features/cli/cli-view';
import { TRANSLATIONS_ES } from '../../i18n/translations.es';

export const routeMeta: RouteMeta = {
  title: TRANSLATIONS_ES.meta.cliTitle,
  meta: [{ name: 'description', content: TRANSLATIONS_ES.meta.cliDescription }]
};

@Component({
  selector: 'app-es-cli-page',
  imports: [CliView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-cli-view />`
})
export default class EsCliPage {}
