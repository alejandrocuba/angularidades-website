import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArchiveView } from '../features/archive/archive-view';
import { buildStaticRouteMeta } from '../layout/seo-head';

export const routeMeta = buildStaticRouteMeta(
  'Angularidades Podcast',
  'Podcast con invitados hispanohablantes compartiendo aprendizajes para desarrolladores Angular. Busca episodios por tema, invitado o país.',
  '/'
);

@Component({
  selector: 'app-root-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class RootHomePage {}
