import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { SiteHeader } from './site-header';

@Component({ template: '' })
class DummyRoutePage {}

describe('SiteHeader', () => {
  it('renders desktop and mobile nav links and closes mobile popover via viewChild', async () => {
    TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([{ path: '**', component: DummyRoutePage }])]
    });

    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();

    const mobileMenu = fixture.nativeElement.querySelector('#mobile-site-menu') as HTMLElement & {
      hidePopover?: () => void;
    };
    const hideSpy = vi.fn();
    mobileMenu.hidePopover = hideSpy;

    const mobileLinks = mobileMenu.querySelectorAll('a.nav-link');
    expect(mobileLinks.length).toBe(3);
    (mobileLinks[0] as HTMLAnchorElement).click();
    await fixture.whenStable();

    expect(hideSpy).toHaveBeenCalledTimes(1);
  });

  it('updates aria-current and active class deterministically across routes and hides on episode detail', async () => {
    TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([{ path: '**', component: DummyRoutePage }])]
    });

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(SiteHeader);
    await router.navigateByUrl('/');
    await fixture.whenStable();

    const desktopLinks = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll('.site-nav .hidden a.nav-link')
      ) as HTMLAnchorElement[];

    expect(desktopLinks()[0].getAttribute('aria-current')).toBe('page');
    expect(desktopLinks()[0].classList.contains('is-active')).toBe(true);

    await router.navigateByUrl('/patrocinio');
    await fixture.whenStable();
    expect(desktopLinks()[0].getAttribute('aria-current')).toBeNull();
    expect(desktopLinks()[1].getAttribute('aria-current')).toBe('page');
    expect(desktopLinks()[1].classList.contains('is-active')).toBe(true);

    await router.navigateByUrl('/acerca');
    await fixture.whenStable();
    expect(desktopLinks()[1].getAttribute('aria-current')).toBeNull();
    expect(desktopLinks()[2].getAttribute('aria-current')).toBe('page');

    await router.navigateByUrl('/episodios/87');
    await fixture.whenStable();
    for (const link of desktopLinks()) {
      expect(link.getAttribute('aria-current')).toBeNull();
      expect(link.classList.contains('is-active')).toBe(false);
    }
  });

  it('ignores synthetic mouseleave targeting documentElement so View Transitions do not bounce indicator', async () => {
    TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([{ path: '**', component: DummyRoutePage }])]
    });

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(SiteHeader);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 25));
    await fixture.whenStable();

    const navWrap = fixture.nativeElement.querySelector('.site-nav .hidden') as HTMLElement;
    const links = Array.from(navWrap.querySelectorAll('a.nav-link')) as HTMLElement[];
    Object.defineProperty(links[0], 'offsetLeft', { value: 0, configurable: true });
    Object.defineProperty(links[0], 'offsetWidth', { value: 97, configurable: true });
    Object.defineProperty(links[2], 'offsetLeft', { value: 205, configurable: true });
    Object.defineProperty(links[2], 'offsetWidth', { value: 78, configurable: true });

    links[2].dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();

    const indicator = navWrap.querySelector('.nav-sliding-indicator') as HTMLElement;
    expect(indicator.style.transform).toBe('translateX(215px)');

    const syntheticLeave = new MouseEvent('mouseleave', {
      relatedTarget: document.documentElement
    });
    navWrap.dispatchEvent(syntheticLeave);
    await new Promise((resolve) => setTimeout(resolve, 25));
    await fixture.whenStable();

    expect(indicator.style.transform).toBe('translateX(215px)');

    const realLeave = new MouseEvent('mouseleave', {
      relatedTarget: document.body
    });
    navWrap.dispatchEvent(realLeave);
    await fixture.whenStable();

    expect(indicator.style.transform).toBe('translateX(10px)');
  });
});
