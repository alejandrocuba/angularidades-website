import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { Episode } from '../../data/episode.model';
import { EPISODES_CATALOG } from '../../data/episodes';
import HomePage from '../../pages/index.page';

function makeEpisode(num: number, title: string, country = 'España'): Episode {
  const slug = String(num).padStart(2, '0');
  return {
    number: num,
    slug,
    videoId: 'dQw4w9WgXcQ',
    title,
    publishedAt: `2025-01-0${Math.min(num, 9)}`,
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    spotifyUrl: '',
    guests: ['Ana Pérez'],
    locations: [{ country, city: 'Madrid', lat: 40.4168, lng: -3.7038 }],
    description: title
  };
}

const FIXTURE_EPISODES: Episode[] = [
  makeEpisode(9, 'Angular Signals Deep Dive - Episode 09'),
  makeEpisode(8, 'AnalogJS SSR - Episode 08'),
  makeEpisode(7, 'Arquitectura Frontend - Episode 07', 'Colombia'),
  makeEpisode(6, 'Testing con Playwright - Episode 06'),
  makeEpisode(5, 'RxJS Patterns - Episode 05'),
  makeEpisode(4, 'Microfrontends - Episode 04'),
  makeEpisode(3, 'Performance en Angular - Episode 03'),
  makeEpisode(2, 'Comunidad Angular - Episode 02'),
  makeEpisode(1, 'Primer episodio - Episode 01')
];

describe('HomePage', () => {
  it('renders frameless hero, globe, open episode rows with thumbnails and truncated titles', async () => {
    TestBed.configureTestingModule({
      imports: [HomePage],
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideRouter([]), { provide: EPISODES_CATALOG, useValue: FIXTURE_EPISODES }]
    });

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-world-globe')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(0);

    for (const block of await fixture.getDeferBlocks()) {
      await block.render(DeferBlockState.Complete);
    }
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(8);

    const firstTitle = fixture.nativeElement
      .querySelector('.episode-row h2 a')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();
    expect(firstTitle).toBe('#09 Angular Signals Deep Dive');
    expect(fixture.nativeElement.querySelector('.episode-row img')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Invitado:');
    expect(fixture.nativeElement.textContent).toContain('Ana Pérez');

    const viewMoreBtn = fixture.nativeElement.querySelector(
      '.episode-feed-viewport > div > button'
    ) as HTMLButtonElement;
    expect(viewMoreBtn).not.toBeNull();
    viewMoreBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(9);

    const topicButtons = Array.from(
      fixture.nativeElement.querySelectorAll('[role="group"] button')
    ) as HTMLButtonElement[];
    const ssrBtn = topicButtons.find((btn) => btn.textContent?.trim() === 'SSR');
    expect(ssrBtn).toBeDefined();
    ssrBtn!.click();
    fixture.detectChanges();
    const searchInput = fixture.nativeElement.querySelector(
      '#episode-search-input'
    ) as HTMLInputElement;
    expect(searchInput.value).toBe('SSR');
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(1);

    ssrBtn!.click();
    fixture.detectChanges();
    expect(searchInput.value).toBe('');
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(8);

    searchInput.value = 'Playwright';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(1);
  });

  it('populates the search input when clicking a country without keeping it selected', async () => {
    TestBed.configureTestingModule({
      imports: [HomePage],
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideRouter([]), { provide: EPISODES_CATALOG, useValue: FIXTURE_EPISODES }]
    });

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    for (const block of await fixture.getDeferBlocks()) {
      await block.render(DeferBlockState.Complete);
    }
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector(
      '#episode-search-input'
    ) as HTMLInputElement;
    const countryButtons = Array.from(
      fixture.nativeElement.querySelectorAll('.episode-row button.indicator-action')
    ) as HTMLButtonElement[];
    const colombiaBtn = countryButtons.find((btn) => btn.textContent?.trim() === 'Colombia');
    expect(colombiaBtn).toBeDefined();

    colombiaBtn!.click();
    fixture.detectChanges();
    expect(searchInput.value).toBe('Colombia');
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(1);
    expect(
      fixture.nativeElement.querySelector('.episode-row button.indicator-action[aria-pressed]')
    ).toBeNull();

    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(8);
  });
});
