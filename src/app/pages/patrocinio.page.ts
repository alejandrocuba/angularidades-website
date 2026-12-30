import {
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { SPONSORSHIP_CONTENT } from '../data/cms-content';
import { buildStaticRouteMeta, SeoHeadService } from '../layout/seo-head';
import { ContactForm } from '../ui/contact-form/contact-form';
import { BrandIcon } from '../ui/icons/brand-icons';

export const routeMeta = buildStaticRouteMeta(
  'Patrocinio | Angularidades Podcast',
  'Conecta tu marca con ingenieros, arquitectos y líderes técnicos de Angular en español.',
  '/patrocinio'
);

@Component({
  selector: 'app-sponsorship-page',
  imports: [FormField, ContactForm, BrandIcon],
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-12 py-8 sm:gap-16 sm:py-12">
      <!-- Partner Brief Header (Static on Load, Left-Aligned) -->
      <header class="max-w-3xl text-center sm:text-start">
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
        >
          {{ content.title }}
        </h1>
        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.subtitle }}
        </p>
      </header>

      <!-- Community Support Card (Matches Obsidian Panel System) -->
      @for (format of externalFormats; track format.id) {
        <section
          [attr.aria-labelledby]="format.id + '-heading'"
          class="obsidian-panel flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-7"
        >
          <div class="min-w-0 max-w-2xl">
            <h2
              [id]="format.id + '-heading'"
              class="m-0 text-xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-2xl"
            >
              {{ format.name }}
            </h2>
            <p class="mt-2.5 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
              {{ format.description }}
            </p>
            @if (format.points.length > 0) {
              <ul
                class="mt-4 mb-0 list-none space-y-2 p-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
                role="list"
              >
                @for (point of format.points; track point) {
                  <li class="flex items-start gap-2.5">
                    <span
                      class="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-orange)]"
                      aria-hidden="true"
                    ></span>
                    <span>{{ point }}</span>
                  </li>
                }
              </ul>
            }
          </div>
          <div class="shrink-0">
            <a
              [href]="format.externalUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary whitespace-nowrap"
            >
              <app-icon name="buymeacoffee" [size]="17" />
              <span>{{ format.ctaLabel || 'Buy Me a Coffee' }}</span>
              <app-icon name="arrow-up-right" [size]="16" />
            </a>
          </div>
        </section>
      }

      <!-- Sponsorship Format Selection + Reusable Contact Form -->
      <section aria-labelledby="sponsorship-formats-heading" class="reveal-on-scroll pb-4">
        <h2
          id="sponsorship-formats-heading"
          class="m-0 mb-6 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ content.formatsTitle }}
        </h2>

        <div
          #sponsorshipFormats
          id="sponsorship-formats"
          role="radiogroup"
          aria-labelledby="sponsorship-formats-heading"
          class="obsidian-panel scroll-mt-20 grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-hidden md:grid-cols-2 md:divide-x md:divide-y-0"
        >
          @for (format of inquiryFormats; track format.id) {
            <label
              class="group flex h-full w-full cursor-pointer flex-col gap-4 p-6 transition-colors duration-150 hover:bg-[var(--surface-hover)] has-[:focus-visible]:bg-[var(--surface-hover)] sm:p-7"
              [class.bg-[var(--surface-hover)]]="formatModel().format === format.name"
            >
              <div class="flex items-center gap-3">
                <input
                  type="radio"
                  [value]="format.name"
                  [formField]="formatForm.format"
                  (change)="onFormatChange()"
                  class="sr-only"
                />
                <span
                  class="inline-flex h-6 w-6 shrink-0 rounded-full border-2 transition-colors duration-150 group-has-[:focus-visible]:outline group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-[var(--focus-ring)]"
                  [class.border-[var(--ink-on-brand)]]="formatModel().format === format.name"
                  [class.bg-[var(--brand-orange)]]="formatModel().format === format.name"
                  [class.shadow-lg]="formatModel().format === format.name"
                  [class.border-[var(--border-subtle)]]="formatModel().format !== format.name"
                  [class.bg-transparent]="formatModel().format !== format.name"
                  [class.group-hover:border-[var(--brand-orange)]]="
                    formatModel().format !== format.name
                  "
                  aria-hidden="true"
                ></span>
                <span class="block text-xl font-bold tracking-tight text-[var(--ink-pure)]">
                  {{ format.name }}
                </span>
              </div>

              <div class="flex flex-1 flex-col">
                <p class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
                  {{ format.description }}
                </p>
                <ul
                  class="mt-4 mb-0 list-none space-y-2 p-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
                  role="list"
                >
                  @for (point of format.points; track point) {
                    <li class="flex items-start gap-2.5">
                      <span
                        class="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-orange)]"
                        aria-hidden="true"
                      ></span>
                      <span>{{ point }}</span>
                    </li>
                  }
                </ul>
              </div>
            </label>
          }
        </div>

        @defer (when formatModel().format; prefetch on idle) {
          @if (formatModel().format; as selected) {
            <div class="mt-10">
              <app-contact-form
                fieldsetId="sponsor-inquiry-form"
                topic="sponsorship"
                [subjectLabel]="selected"
                [heading]="content.formTitlePrefix + ' ' + selected.toLowerCase()"
                [focusTrigger]="formFocusTrigger()"
              />
            </div>
          }
        }
      </section>
    </div>
  `
})
export default class SponsorshipPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly seoHead = inject(SeoHeadService);
  private readonly sponsorshipFormats = viewChild<ElementRef<HTMLElement>>('sponsorshipFormats');

  protected readonly content = SPONSORSHIP_CONTENT;
  protected readonly externalFormats = SPONSORSHIP_CONTENT.formats.filter((format) =>
    Boolean(format.externalUrl)
  );
  protected readonly inquiryFormats = SPONSORSHIP_CONTENT.formats.filter(
    (format) => !format.externalUrl
  );
  protected readonly formFocusTrigger = signal<{
    nonce: number;
    mode: 'desktop' | 'mobile';
  } | null>(null);
  private focusNonce = 0;
  private pendingRafId: number | null = null;

  protected readonly formatModel = signal({ format: '' });
  protected readonly formatForm = form(this.formatModel, (s) => {
    required(s.format);
  });

  constructor() {
    this.seoHead.setJsonLd({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: SPONSORSHIP_CONTENT.title,
      description: SPONSORSHIP_CONTENT.subtitle,
      inLanguage: 'es',
      url: 'https://angularidades.com/patrocinio'
    });

    this.destroyRef.onDestroy(() => {
      if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingRafId);
        this.pendingRafId = null;
      }
    });
  }

  protected onFormatChange(): void {
    if (typeof requestAnimationFrame !== 'function') return;
    const isDesktop = this.document.defaultView?.matchMedia('(min-width: 768px)').matches ?? false;
    this.focusNonce += 1;
    this.formFocusTrigger.set({
      nonce: this.focusNonce,
      mode: isDesktop ? 'desktop' : 'mobile'
    });
    if (!isDesktop) return;
    if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.pendingRafId);
    }
    this.pendingRafId = requestAnimationFrame(() => {
      this.pendingRafId = null;
      this.sponsorshipFormats()?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  }
}
