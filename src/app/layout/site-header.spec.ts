import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('renders desktop and mobile nav links and closes mobile popover via viewChild', async () => {
    TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([{ path: '**', children: [] }])]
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
});
