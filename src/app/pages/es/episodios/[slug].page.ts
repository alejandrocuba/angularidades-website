import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EpisodeDetailView } from '../../../features/episode-detail/episode-detail-view';

@Component({
  selector: 'app-es-episode-detail-page',
  imports: [EpisodeDetailView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-episode-detail-view [slug]="slug()" />`
})
export default class EsEpisodeDetailPage {
  readonly slug = input.required<string>();
}
