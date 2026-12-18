import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageStore } from '../i18n/language';
import { BrandIcon } from '../ui/icons/brand-icons';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="site-header">
      <div class="header-inner">
        <a
          [routerLink]="lang.routeFor('home')"
          class="flex min-h-11 items-center gap-2.5 rounded-lg py-1 pe-2 text-[var(--ink-primary)] no-underline"
        >
          <img
            src="/assets/brand/icon-mark-orange.svg"
            alt=""
            width="32"
            height="22"
            class="h-6 w-auto"
          />
          <img
            src="/assets/brand/logo-wordmark-white.svg"
            alt="Angularidades"
            width="156"
            height="14"
            class="h-4 w-auto sm:h-[1.125rem]"
          />
        </a>

        <nav class="site-nav" [attr.aria-label]="lang.t().nav.primaryLabel">
          <ul class="hidden items-center gap-1 md:flex" role="list">
            <li>
              <a
                class="nav-link"
                [routerLink]="lang.routeFor('home')"
                routerLinkActive="is-active"
                [routerLinkActiveOptions]="{ exact: true }"
                #homeRla="routerLinkActive"
                [attr.aria-current]="homeRla.isActive ? 'page' : null"
              >
                {{ lang.t().nav.episodes }}
              </a>
            </li>
            <li>
              <a
                class="nav-link"
                [routerLink]="lang.routeFor('cli')"
                routerLinkActive="is-active"
                #cliRla="routerLinkActive"
                [attr.aria-current]="cliRla.isActive ? 'page' : null"
              >
                {{ lang.t().nav.cli }}
              </a>
            </li>
            <li>
              <a
                class="nav-link"
                [routerLink]="lang.routeFor('sponsorship')"
                routerLinkActive="is-active"
                #sponRla="routerLinkActive"
                [attr.aria-current]="sponRla.isActive ? 'page' : null"
              >
                {{ lang.t().nav.sponsorship }}
              </a>
            </li>
            <li>
              <a
                class="nav-link"
                [routerLink]="lang.routeFor('about')"
                routerLinkActive="is-active"
                #aboutRla="routerLinkActive"
                [attr.aria-current]="aboutRla.isActive ? 'page' : null"
              >
                {{ lang.t().nav.about }}
              </a>
            </li>
          </ul>

          <button
            type="button"
            (click)="switchLanguage()"
            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 text-xs font-bold tracking-wider text-[var(--accent-gold)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
            [attr.aria-label]="lang.locale() === 'es' ? 'Switch to English' : 'Cambiar a español'"
          >
            {{ lang.t().nav.switchLanguage }}
          </button>

          <button
            type="button"
            popovertarget="mobile-site-menu"
            popovertargetaction="toggle"
            aria-controls="mobile-site-menu"
            class="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 text-sm font-semibold text-[var(--ink-primary)] md:hidden cursor-pointer"
          >
            <app-icon name="menu" [size]="18" />
            <span>{{ lang.t().nav.menu }}</span>
          </button>

          <ul id="mobile-site-menu" class="mobile-menu-popover" popover="auto" role="list">
            <li>
              <a
                class="nav-link w-full"
                [routerLink]="lang.routeFor('home')"
                (click)="closeMobileMenu()"
              >
                {{ lang.t().nav.episodes }}
              </a>
            </li>
            <li>
              <a
                class="nav-link w-full"
                [routerLink]="lang.routeFor('cli')"
                (click)="closeMobileMenu()"
              >
                {{ lang.t().nav.cli }}
              </a>
            </li>
            <li>
              <a
                class="nav-link w-full"
                [routerLink]="lang.routeFor('sponsorship')"
                (click)="closeMobileMenu()"
              >
                {{ lang.t().nav.sponsorship }}
              </a>
            </li>
            <li>
              <a
                class="nav-link w-full"
                [routerLink]="lang.routeFor('about')"
                (click)="closeMobileMenu()"
              >
                {{ lang.t().nav.about }}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  `
})
export class SiteHeader {
  protected readonly lang = inject(LanguageStore);
  private readonly router = inject(Router);
  protected readonly nextLang = computed(() => this.lang.oppositeLocale());

  protected switchLanguage(): void {
    const target = this.nextLang();
    const nextUrl = this.lang.switchLocaleUrl(this.router.url, target);
    this.lang.setLocale(target, true);
    void this.router.navigateByUrl(nextUrl);
  }

  protected closeMobileMenu(): void {
    if (typeof document === 'undefined') return;
    const menu = document.getElementById('mobile-site-menu') as
      (HTMLElement & { hidePopover?: () => void }) | null;
    menu?.hidePopover?.();
  }
}
