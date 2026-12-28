import { Component } from '@angular/core';
import { NOT_FOUND_ROUTE_META, NotFoundView } from '../features/not-found/not-found-view';

export const routeMeta = NOT_FOUND_ROUTE_META;

@Component({
  selector: 'app-catch-all-not-found-page',
  imports: [NotFoundView],
  host: { class: 'flex flex-1 flex-col' },
  template: `<app-not-found-view />`
})
export default class CatchAllNotFoundPage {}
