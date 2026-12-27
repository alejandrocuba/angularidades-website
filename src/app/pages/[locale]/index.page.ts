import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { ArchiveView } from '../../features/archive/archive-view';
import { buildStaticRouteMeta } from '../../layout/seo-head';

export const routeMeta: RouteMeta = buildStaticRouteMeta(
  () => $localize`:@@metaHomeTitle:Angularidades Podcast`,
  () =>
    $localize`:@@metaHomeDescription:Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.`,
  '/'
);

@Component({
  selector: 'app-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class HomePage {}
