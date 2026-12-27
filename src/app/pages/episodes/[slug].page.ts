import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EpisodeDetailView } from '../../features/episode-detail/episode-detail-view';

export { routeMeta } from '../[locale]/episodes/[slug].page';

@Component({
  selector: 'app-root-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class RootEpisodeDetailPage {
  readonly slug = input.required<string>();
}
