import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SponsorshipView } from '../features/sponsorship/sponsorship-view';

export { routeMeta } from './[locale]/sponsorship.page';

@Component({
  selector: 'app-root-sponsorship-page',
  imports: [SponsorshipView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-sponsorship-view />`
})
export default class RootSponsorshipPage {}
