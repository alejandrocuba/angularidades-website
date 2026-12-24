import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationCenter } from '../ui/notification/notification';
import { LanguageStore } from './language';
import { LanguagePrompt } from './language-prompt';

describe('LanguagePrompt', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [LanguagePrompt],
      providers: [provideRouter([])]
    });
  });

  it('shows English switch notification on /es when browser is English and no preference is saved', async () => {
    const langSpy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const langsSpy = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);

    const lang = TestBed.inject(LanguageStore);
    const notifications = TestBed.inject(NotificationCenter);
    lang.setLocale('es', false);

    const fixture = TestBed.createComponent(LanguagePrompt);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(notifications.items().length).toBe(1);
    expect(notifications.items()[0].message).toBe('Switch language?');
    expect(notifications.items()[0].actionLabel).toBe('English');

    langSpy.mockRestore();
    langsSpy.mockRestore();
  });

  it('never shows Spanish switch notification on /en', async () => {
    const langSpy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');
    const langsSpy = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-ES']);

    const lang = TestBed.inject(LanguageStore);
    const notifications = TestBed.inject(NotificationCenter);
    lang.setLocale('en', false);

    const fixture = TestBed.createComponent(LanguagePrompt);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(notifications.items().length).toBe(0);

    langSpy.mockRestore();
    langsSpy.mockRestore();
  });

  it('does not show notification when user explicitly saved es in localStorage', async () => {
    window.localStorage.setItem('lang', 'es');
    const langSpy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const langsSpy = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);

    const lang = TestBed.inject(LanguageStore);
    const notifications = TestBed.inject(NotificationCenter);
    lang.setLocale('es', false);

    const fixture = TestBed.createComponent(LanguagePrompt);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(notifications.items().length).toBe(0);

    langSpy.mockRestore();
    langsSpy.mockRestore();
  });
});
