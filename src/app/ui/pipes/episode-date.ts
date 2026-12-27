import { Pipe, PipeTransform } from '@angular/core';
import { formatEpisodeDate } from '../../data/episodes';
import { AppLocale, injectAppLocale } from '../../i18n/locale-routes';

@Pipe({
  name: 'episodeDate'
})
export class EpisodeDatePipe implements PipeTransform {
  private readonly defaultLocale = injectAppLocale();

  transform(isoDate: string | null | undefined, locale: AppLocale = this.defaultLocale): string {
    if (!isoDate) return '';
    return formatEpisodeDate(isoDate, locale);
  }
}
