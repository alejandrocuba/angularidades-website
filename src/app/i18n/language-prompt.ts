import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  signal
} from '@angular/core';
import { Router } from '@angular/router';
import { NotificationCenter } from '../ui/notification/notification';
import { LanguageStore } from './language';

const NOTIFICATION_ID = 'language-prompt';
const DISMISS_KEY = 'lang-prompt-dismissed';

@Component({
  selector: 'app-language-prompt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ''
})
export class LanguagePrompt {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationCenter);
  private readonly lang = inject(LanguageStore);
  private readonly router = inject(Router);
  private readonly browserReady = signal(false);
  private readonly dismissed = signal(false);

  constructor() {
    afterNextRender(() => {
      try {
        if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
          this.dismissed.set(true);
        }
      } catch {
        // Ignore storage access errors
      }
      this.browserReady.set(true);
    });

    effect(() => {
      const shouldShow =
        this.browserReady() &&
        !this.dismissed() &&
        this.lang.locale() === 'es' &&
        !this.lang.hasExplicitPreference() &&
        this.lang.isBrowserEnglish();

      if (shouldShow) {
        this.notifications.show({
          id: NOTIFICATION_ID,
          message: 'Switch language?',
          actionLabel: 'English',
          dismissLabel: 'Dismiss language suggestion',
          lang: 'en',
          onAction: () => this.switchToEnglish(),
          onDismiss: () => this.dismiss()
        });
      } else {
        this.notifications.dismiss(NOTIFICATION_ID);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.notifications.dismiss(NOTIFICATION_ID);
    });
  }

  protected switchToEnglish(): void {
    this.dismissed.set(true);
    const nextUrl = this.lang.switchLocaleUrl(this.router.url, 'en');
    this.lang.setLocale('en', true);
    void this.router.navigateByUrl(nextUrl);
  }

  protected dismiss(): void {
    this.dismissed.set(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
  }
}
