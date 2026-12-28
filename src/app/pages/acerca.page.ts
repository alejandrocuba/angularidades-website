import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ABOUT_CONTENT, parseInlineLinks } from '../data/cms-content';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { buildStaticRouteMeta } from '../layout/seo-head';
import { ContactForm } from '../ui/contact-form/contact-form';
import { BrandIcon } from '../ui/icons/brand-icons';

export const routeMeta = buildStaticRouteMeta(
  'Acerca de | Angularidades Podcast',
  'Historia de Angularidades, su creador Alejandro Cuba Ruiz y el stack técnico detrás del podcast.',
  '/acerca'
);

@Component({
  selector: 'app-about-page',
  imports: [RouterLink, BrandIcon, ContactForm, NgOptimizedImage],
  providers: [
    {
      provide: IMAGE_LOADER,
      useValue: (config: ImageLoaderConfig) => {
        const defaultWidth = config.src === 'alejandro-cuba' ? 480 : 768;
        return `/assets/about/${config.src}-${config.width ?? defaultWidth}w.webp`;
      }
    }
  ],
  template: `
    <article class="mx-auto flex w-full max-w-3xl flex-col gap-16 py-8 sm:gap-20 sm:py-12">
      <!-- Editorial Article Opening (Static on Load, Left-Aligned) -->
      <header>
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
        >
          {{ content.title }}
        </h1>

        <p class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.subtitle }}
        </p>

        <h2
          class="mt-10 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ content.origin.title }}
        </h2>

        <p class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          @for (seg of originP1Segments(); track $index) {
            @if (seg.kind === 'text') {
              {{ seg.text }}
            } @else if (seg.external) {
              <a
                [href]="seg.href"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
                ><span>{{ seg.label }}</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
            } @else {
              <a [routerLink]="seg.href" class="indicator-action indicator-action--inline">{{
                seg.label
              }}</a>
            }
          }
        </p>

        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.origin.p2 }}
        </p>

        <figure class="mx-0 mt-10 mb-0">
          @if (content.origin.storyImage) {
            <img
              [src]="content.origin.storyImage"
              [alt]="content.origin.storyImageAlt"
              loading="lazy"
              width="768"
              height="576"
              class="aspect-[16/9] w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
            />
          } @else {
            <img
              ngSrc="garageband-keyboard"
              ngSrcset="480w, 768w, 1024w"
              sizes="(min-width: 768px) 768px, 100vw"
              [alt]="content.origin.storyImageAlt"
              width="768"
              height="576"
              class="aspect-[16/9] w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
            />
          }
          <figcaption class="mt-3 text-sm text-[var(--ink-muted)]">
            {{ content.origin.storyImageCaption }}
          </figcaption>
        </figure>

        <h2
          class="mt-12 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ content.today.title }}
        </h2>

        <p class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.today.p3 }}
        </p>

        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          @for (seg of followUpdatesSegments(); track $index) {
            @if (seg.kind === 'text') {
              {{ seg.text }}
            } @else if (seg.external) {
              <a
                [href]="seg.href"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
                ><span>{{ seg.label }}</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
            } @else {
              <a [routerLink]="seg.href" class="indicator-action indicator-action--inline">{{
                seg.label
              }}</a>
            }
          }
        </p>

        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          @for (seg of collaborateIntroSegments(); track $index) {
            @if (seg.kind === 'text') {
              {{ seg.text }}
            } @else if (seg.external) {
              <a
                [href]="seg.href"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
                ><span>{{ seg.label }}</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
            } @else {
              <a [routerLink]="seg.href" class="indicator-action indicator-action--inline">{{
                seg.label
              }}</a>
            }
          }
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            (click)="toggleContactForm()"
            [attr.aria-expanded]="showContactForm()"
            aria-controls="about-contact-form"
            class="btn-primary"
          >
            <app-icon name="mail" [size]="16" />
            <span>{{ content.today.collaborateButton }}</span>
          </button>
        </div>

        @if (showContactForm()) {
          <div class="mt-6">
            <app-contact-form
              fieldsetId="about-contact-form"
              topic="general"
              [recipientEmail]="links.contactEmail"
              [subjectLabel]="content.today.collaborateFormTitle"
              [heading]="content.today.collaborateFormTitle"
              [messagePlaceholder]="content.today.collaborateFormPlaceholder"
            />
          </div>
        }
      </header>

      <!-- Behind the Scenes (Obsidian Spec List) -->
      <section class="reveal-on-scroll">
        <h2 class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl">
          {{ content.production.title }}
        </h2>
        <p class="mt-2.5 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.production.description }}
        </p>

        <dl
          class="obsidian-panel mt-6 mb-0 divide-y divide-[var(--border-hairline)] overflow-hidden"
        >
          @for (item of content.production.items; track item.name) {
            <div
              class="grid grid-cols-1 gap-1.5 px-6 py-5 transition-colors duration-150 hover:bg-[var(--surface-hover)] sm:grid-cols-[18rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
            >
              <dt class="m-0 text-base font-bold text-[var(--ink-pure)] sm:text-lg">
                <a
                  [href]="item.href"
                  target="_blank"
                  [attr.rel]="
                    item.affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'
                  "
                  class="indicator-action inline-flex items-center gap-1"
                >
                  <span>{{ item.affiliate ? '*' : '' }}{{ item.name }}</span>
                  <app-icon name="arrow-up-right" [size]="14" class="text-[var(--ink-muted)]" />
                </a>
              </dt>
              <dd class="m-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                {{ item.role }}
              </dd>
            </div>
          }
        </dl>
        <p class="mt-3 mb-0 text-sm text-[var(--ink-muted)]">
          {{ content.production.affiliateNote }}
        </p>
      </section>

      <!-- Angularidades CLI Section -->
      <section id="angularidades-cli" class="reveal-on-scroll">
        <h2 class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl">
          {{ content.cli.title }}
        </h2>
        <p class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.cli.subtitle }}
        </p>
        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ content.cli.workflowBody }}
        </p>

        <div class="mt-6">
          <a [href]="links.cliRepo" target="_blank" rel="noopener noreferrer" class="btn-primary">
            <app-icon name="github" [size]="17" />
            <span>{{ content.cli.githubButtonLabel }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>

        <h3 class="mt-10 mb-4 text-xl font-bold tracking-[-0.015em] text-[var(--ink-pure)]">
          {{ content.cli.commandsTitle }}
        </h3>
        <ul
          class="obsidian-panel m-0 list-none divide-y divide-[var(--border-hairline)] overflow-hidden p-0"
          role="list"
        >
          @for (item of content.cli.commands; track item.cmd) {
            <li
              class="grid grid-cols-1 gap-2 px-6 py-5 transition-colors duration-150 hover:bg-[var(--surface-hover)] md:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] md:items-baseline md:gap-8"
            >
              <div class="flex items-center justify-between gap-2">
                <pre
                  class="m-0 min-w-0 whitespace-pre-wrap break-words font-mono text-sm font-semibold text-[var(--accent-gold)] sm:text-base"
                ><code>{{ item.cmd }}</code></pre>
                <button
                  type="button"
                  (click)="copyText(item.cmd, item.cmd)"
                  [attr.aria-label]="copyAriaLabel(item.cmd)"
                  class="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-white/5 hover:text-[var(--ink-pure)] cursor-pointer"
                >
                  <app-icon
                    [name]="copiedKey() === item.cmd ? 'check' : 'copy'"
                    [size]="15"
                    [class.text-[var(--status-live)]]="copiedKey() === item.cmd"
                  />
                </button>
              </div>
              <p class="m-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                {{ item.description }}
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Behind the Mic (Host Portrait & Narrative Bio) -->
      <section class="reveal-on-scroll pb-4">
        <h2 class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl">
          {{ content.host.title }}
        </h2>

        <div
          class="mt-8 grid grid-cols-1 items-start gap-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-10"
        >
          <figure class="m-0">
            @if (content.host.image) {
              <img
                [src]="content.host.image"
                [alt]="content.host.imageAlt"
                loading="lazy"
                width="480"
                height="360"
                class="aspect-square w-44 rounded-2xl border border-[var(--border-subtle)] object-cover object-top sm:w-full"
              />
            } @else {
              <img
                ngSrc="alejandro-cuba"
                ngSrcset="240w, 480w"
                sizes="(min-width: 640px) 192px, 176px"
                [alt]="content.host.imageAlt"
                width="480"
                height="360"
                class="aspect-square w-44 rounded-2xl border border-[var(--border-subtle)] object-cover object-top sm:w-full"
              />
            }
          </figure>

          <div>
            <h3 class="m-0 text-xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-2xl">
              {{ content.host.name }}
            </h3>
            <p class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
              {{ content.host.bio }}
            </p>
            <div class="mt-4">
              <a
                [href]="content.host.website"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex min-h-11 items-center gap-1.5 text-base sm:text-lg"
              >
                <span>{{ content.host.websiteLabel }}</span>
                <app-icon name="arrow-up-right" [size]="16" class="text-[var(--ink-muted)]" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  `
})
export default class AboutPage {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly links = PODCAST_LINKS;
  protected readonly content = ABOUT_CONTENT;
  protected readonly originP1Segments = computed(() => parseInlineLinks(this.content.origin.p1));
  protected readonly followUpdatesSegments = computed(() =>
    parseInlineLinks(this.content.today.followUpdates)
  );
  protected readonly collaborateIntroSegments = computed(() =>
    parseInlineLinks(this.content.today.collaborateIntro)
  );
  protected readonly showContactForm = signal(false);
  protected readonly copiedKey = signal<string | null>(null);

  private copyTimer?: ReturnType<typeof setTimeout>;

  private pendingRafId: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.copyTimer);
      if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingRafId);
        this.pendingRafId = null;
      }
    });
  }

  protected copyAriaLabel(cmd: string): string {
    return this.copiedKey() === cmd ? 'Comando copiado' : `Copiar ${cmd}`;
  }

  protected copyText(key: string, text: string): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        this.copiedKey.set(key);
        clearTimeout(this.copyTimer);
        this.copyTimer = setTimeout(() => this.copiedKey.set(null), 2000);
      })
      .catch(() => {
        this.copiedKey.set(null);
      });
  }

  protected toggleContactForm(): void {
    const next = !this.showContactForm();
    this.showContactForm.set(next);
    if (next && typeof document !== 'undefined') {
      if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingRafId);
      }
      this.pendingRafId = requestAnimationFrame(() => {
        this.pendingRafId = null;
        document.getElementById('about-contact-form')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });
      });
    }
  }
}
