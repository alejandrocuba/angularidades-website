import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { NotFoundView } from './not-found-view';

describe('NotFoundView', () => {
  let fixture: ComponentFixture<NotFoundView>;

  beforeEach(async () => {
    document.head.innerHTML =
      '<link rel="canonical" href="https://angularidades.com/en" />' +
      '<script id="angularidades-jsonld" type="application/ld+json">{}</script>';

    await TestBed.configureTestingModule({
      imports: [NotFoundView],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundView);
    fixture.detectChanges();
  });

  it('renders clean Spanish 404 copy without Error 404 eyebrow, clears canonical/JSON-LD, and sets noindex', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Página no encontrada');
    expect(el.textContent).not.toContain('Error 404');
    expect(el.querySelector('a[href="/"]')?.textContent?.trim()).toBe('Ir a la página principal');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('script#angularidades-jsonld')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow'
    );
  });

  it('links to YouTube, Spotify, Apple Podcasts, and home', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a[href="https://www.youtube.com/@angularidades"]')).not.toBeNull();
    expect(el.querySelector('a[href*="open.spotify.com"]')).not.toBeNull();
    expect(el.querySelector('a[href*="podcasts.apple.com"]')).not.toBeNull();
    expect(el.querySelector('a[href="/"]')).not.toBeNull();
  });
});
