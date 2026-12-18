import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EpisodeDetailView } from '../../../features/episode-detail/episode-detail-view';

@Component({
  selector: 'app-en-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class EnEpisodeDetailPage {
  readonly slug = input.required<string>();
}
