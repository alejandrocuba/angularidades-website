import { Pipe, PipeTransform } from '@angular/core';
import { formatEpisodeDate } from '../../data/episodes';
import { Locale } from '../../i18n/i18n.model';

@Pipe({
  name: 'episodeDate'
})
export class EpisodeDatePipe implements PipeTransform {
  transform(isoDate: string | null | undefined, locale: Locale): string {
    if (!isoDate) return '';
    return formatEpisodeDate(isoDate, locale);
  }
}
