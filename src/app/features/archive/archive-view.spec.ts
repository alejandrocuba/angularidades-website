import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { Episode } from '../../data/episode.model';
import { EPISODES_CATALOG } from '../../data/episodes';
import { ArchiveView } from './archive-view';

const FIXTURE_EPISODES: Episode[] = [
  {
    number: 2,
    slug: '02',
    videoId: 'dQw4w9WgXcQ',
    title: 'Angular Signals Deep Dive',
    publishedAt: '2025-02-01',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    spotifyUrl: '',
    guests: ['Ana Pérez'],
    locations: [{ country: 'España', city: 'Madrid', lat: 40.4168, lng: -3.7038 }],
    description: 'Reactividad.'
  },
  {
    number: 1,
    slug: '01',
    videoId: 'jNQXAC9IVRw',
    title: 'AnalogJS SSR',
    publishedAt: '2025-01-01',
    youtubeUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    spotifyUrl: '',
    guests: ['Carlos Ruiz'],
    locations: [{ country: 'Colombia', city: 'Bogotá', lat: 4.711, lng: -74.0721 }],
    description: 'Prerender.'
  }
];

describe('ArchiveView', () => {
  it('starts with no pre-selected shuffle episode and filters by search query', () => {
    TestBed.configureTestingModule({
      imports: [ArchiveView],
      providers: [provideRouter([]), { provide: EPISODES_CATALOG, useValue: FIXTURE_EPISODES }]
    });

    const fixture = TestBed.createComponent(ArchiveView);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#shuffle-popover img')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(2);

    const searchInput = fixture.nativeElement.querySelector(
      '#episode-search-input'
    ) as HTMLInputElement;
    searchInput.value = 'Signals';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.episode-row').length).toBe(1);

    const shuffleBtn = fixture.nativeElement.querySelector(
      'button[popovertarget="shuffle-popover"]'
    ) as HTMLButtonElement;
    shuffleBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#shuffle-popover img')).not.toBeNull();
  });
});
