import { Pipe, PipeTransform } from '@angular/core';
import { formatEpisodeDate } from '../../data/episodes';

@Pipe({
  name: 'episodeDate'
})
export class EpisodeDatePipe implements PipeTransform {
  transform(isoDate: string | null | undefined): string {
    if (!isoDate) return '';
    return formatEpisodeDate(isoDate);
  }
}
