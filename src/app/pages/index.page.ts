import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArchiveView } from '../features/archive/archive-view';

export { routeMeta } from './[locale]/index.page';

@Component({
  selector: 'app-root-home-page',
  imports: [ArchiveView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-archive-view />`
})
export default class RootHomePage {}
