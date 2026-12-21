import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { LanguageStore } from '../i18n/language';
import { LocalizedSection } from '../i18n/localized-routes';
import { BrandIcon } from '../ui/icons/brand-icons';
import { SlidingIndicatorController } from '../ui/sliding-indicator/sliding-indicator';

interface NavItem {
  section: Exclude<LocalizedSection, 'episode'>;
  route: string;
  label: string;
  exact: boolean;
}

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
          <ul
            #desktopList
            class="relative hidden items-center gap-1 md:flex"
            role="list"
            (mouseleave)="syncIndicatorToActive()"
          >
            @for (item of navItems(); track item.section) {
              <li>
                <a
                  class="nav-link"
                  [routerLink]="item.route"
                  routerLinkActive="is-active"
                  [routerLinkActiveOptions]="{ exact: item.exact }"
                  #rla="routerLinkActive"
                  [attr.aria-current]="rla.isActive ? 'page' : null"
                  (mouseenter)="indicator.moveTo($event.currentTarget, 10)"
                  (focus)="indicator.moveTo($event.currentTarget, 10)"
                >
                  {{ item.label }}
                </a>
              </li>
            }
            <li
              class="nav-sliding-indicator"
              [class.is-animated]="indicator.ready()"
              aria-hidden="true"
              [style.opacity]="indicator.visible() ? 1 : 0"
              [style.inline-size.px]="indicator.width()"
              [style.transform]="'translateX(' + indicator.left() + 'px)'"
            ></li>
          </ul>

          <button
            type="button"
            popovertarget="mobile-site-menu"
            popovertargetaction="toggle"
            aria-controls="mobile-site-menu"
            class="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-[var(--ink-primary)] md:hidden cursor-pointer"
          >
            <app-icon name="menu" [size]="18" />
            <span>{{ lang.t().nav.menu }}</span>
          </button>

          <ul
            #mobileMenu
            id="mobile-site-menu"
            class="mobile-menu-popover"
            popover="auto"
            role="list"
          >
            @for (item of navItems(); track item.section) {
              <li>
                <a
                  class="nav-link w-full"
                  [routerLink]="item.route"
                  routerLinkActive="is-active"
                  [routerLinkActiveOptions]="{ exact: item.exact }"
                  #mobileRla="routerLinkActive"
                  [attr.aria-current]="mobileRla.isActive ? 'page' : null"
                  (click)="closeMobileMenu()"
                >
                  {{ item.label }}
                </a>
              </li>
            }
          </ul>
        </nav>
      </div>
    </header>
  `
})
export class SiteHeader {
  protected readonly lang = inject(LanguageStore);
  private readonly router = inject(Router);
  private readonly mobileMenu = viewChild<ElementRef<HTMLElement>>('mobileMenu');
  private readonly desktopList = viewChild<ElementRef<HTMLElement>>('desktopList');

  protected readonly indicator = new SlidingIndicatorController();

  protected readonly navItems = computed<NavItem[]>(() => {
    const nav = this.lang.t().nav;
    return [
      { section: 'home', route: this.lang.routeFor('home'), label: nav.episodes, exact: true },
      { section: 'cli', route: this.lang.routeFor('cli'), label: nav.cli, exact: false },
      {
        section: 'sponsorship',
        route: this.lang.routeFor('sponsorship'),
        label: nav.sponsorship,
        exact: false
      },
      { section: 'about', route: this.lang.routeFor('about'), label: nav.about, exact: false }
    ];
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => this.syncIndicatorToActive());
        }
      });

    afterNextRender(() => {
      this.syncIndicatorToActive();
    });
  }

  protected syncIndicatorToActive(): void {
    this.indicator.syncToActive(
      this.desktopList()?.nativeElement,
      'a.nav-link[aria-current="page"]',
      10
    );
  }

  protected closeMobileMenu(): void {
    const menu = this.mobileMenu()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    menu?.hidePopover?.();
  }
}
