import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  viewChild
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { injectAppLocale, localePath } from '../i18n/locale-routes';
import { BrandIcon } from '../ui/icons/brand-icons';
import { SlidingIndicatorController } from '../ui/sliding-indicator/sliding-indicator';

interface NavItem {
  key: string;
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
          [routerLink]="homeRoute"
          class="group flex min-h-11 items-center gap-2.5 rounded-lg py-1 pe-2 text-[var(--ink-primary)] no-underline"
        >
          <svg
            width="32"
            height="22"
            viewBox="246 39 313 215"
            fill="none"
            aria-hidden="true"
            class="h-6 w-auto text-[var(--brand-orange)] transition-colors duration-150 group-hover:text-[var(--brand-orange-hover)] group-focus-visible:text-[var(--brand-orange-hover)]"
          >
            <path
              d="M292.674 254L404.758 39H263.298C253.749 39 246.008 46.7409 246.008 56.2898V236.71C246.008 246.259 253.749 254 263.298 254H292.674Z"
              fill="currentColor"
            />
            <path
              d="M361.479 231.039L349.758 254H461.424L456.841 231.039H361.479Z"
              fill="currentColor"
            />
            <path
              d="M432.306 93.0612L385.277 184.699H448.923L435.012 93.5018C434.801 92.1199 432.944 91.8176 432.306 93.0612Z"
              fill="currentColor"
            />
            <path
              d="M513.507 254L476.84 39H541.217C550.766 39 558.507 46.7409 558.507 56.2898V236.71C558.507 246.259 550.766 254 541.217 254H513.507Z"
              fill="currentColor"
            />
          </svg>
          <img
            src="/assets/brand/logo-wordmark-white.svg"
            alt="Angularidades"
            width="156"
            height="14"
            class="h-4 w-auto sm:h-[1.125rem]"
          />
        </a>

        <nav class="site-nav" i18n-aria-label="@@navPrimaryLabel" aria-label="Navegación principal">
          <div class="relative hidden md:block" (mouseleave)="syncIndicatorToActive()">
            <ul #desktopList class="flex items-center gap-1" role="list">
              @for (item of navItems(); track item.key) {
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
            </ul>
            <span
              class="nav-sliding-indicator"
              [class.is-animated]="indicator.ready()"
              aria-hidden="true"
              [style.opacity]="indicator.visible() ? 1 : 0"
              [style.inline-size.px]="indicator.width()"
              [style.transform]="'translateX(' + indicator.left() + 'px)'"
            ></span>
          </div>

          <button
            type="button"
            popovertarget="mobile-site-menu"
            popovertargetaction="toggle"
            aria-controls="mobile-site-menu"
            i18n-aria-label="@@navMenu"
            aria-label="Menú"
            class="mobile-menu-trigger inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-transparent text-[var(--ink-pure)] transition-colors duration-150 hover:border-[var(--brand-orange-hover)] hover:bg-[var(--brand-orange-hover)] hover:text-[var(--ink-on-brand)] focus-visible:border-[var(--brand-orange-hover)] focus-visible:bg-[var(--brand-orange-hover)] focus-visible:text-[var(--ink-on-brand)] md:hidden cursor-pointer"
          >
            <app-icon name="menu" [size]="20" />
          </button>

          <ul
            #mobileMenu
            id="mobile-site-menu"
            class="mobile-menu-popover"
            popover="auto"
            role="list"
          >
            @for (item of navItems(); track item.key) {
              <li>
                <a
                  class="nav-link"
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
  private readonly locale = injectAppLocale();
  private readonly router = inject(Router);
  private readonly mobileMenu = viewChild<ElementRef<HTMLElement>>('mobileMenu');
  private readonly desktopList = viewChild<ElementRef<HTMLElement>>('desktopList');

  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });

  protected readonly homeRoute = localePath('/', this.locale);
  protected readonly indicator = new SlidingIndicatorController();

  protected readonly navItems = computed<NavItem[]>(() => [
    {
      key: 'home',
      route: localePath('/', this.locale),
      label: $localize`:@@navEpisodes:Episodios`,
      exact: true
    },
    {
      key: 'sponsorship',
      route: localePath('/sponsorship', this.locale),
      label: $localize`:@@navSponsorship:Patrocinio`,
      exact: false
    },
    {
      key: 'about',
      route: localePath('/about', this.locale),
      label: $localize`:@@navAbout:Acerca`,
      exact: false
    }
  ]);

  constructor() {
    effect(() => {
      if (
        this.routerEvent() instanceof NavigationEnd &&
        typeof requestAnimationFrame === 'function'
      ) {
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
