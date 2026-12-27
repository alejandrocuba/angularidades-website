import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AboutView } from '../features/about/about-view';

export { routeMeta } from './[locale]/about.page';

@Component({
  selector: 'app-root-about-page',
  imports: [AboutView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-about-view />`
})
export default class RootAboutPage {}
