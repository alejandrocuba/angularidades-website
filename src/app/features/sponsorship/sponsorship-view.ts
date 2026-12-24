import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { EpisodesRepository } from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-sponsorship-view',
  imports: [BrandIcon, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-16 py-8 sm:gap-20 sm:py-12">
      <!-- Partner Brief Header (Static on Load, Left-Aligned) -->
      <header>
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
        >
          {{ lang.t().sponsorship.title }}
        </h1>
        <p
          class="mt-3 mb-0 max-w-[60ch] text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
        >
          {{ lang.t().sponsorship.subtitle }}
        </p>
      </header>

      <!-- Unified Obsidian Media-Kit Metrics Bar -->
      <section aria-label="Audience metrics">
        <dl
          class="m-0 grid grid-cols-1 gap-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] p-6 sm:grid-cols-3 sm:p-8"
        >
          <div class="flex flex-col-reverse">
            <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
              {{ lang.t().sponsorship.metrics.episodesLabel }}
            </dt>
            <dd
              class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
            >
              {{ stats.episodeCount }}<span class="text-[var(--brand-orange)]">+</span>
            </dd>
          </div>

          <div class="flex flex-col-reverse">
            <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
              {{ lang.t().sponsorship.metrics.viewsLabel }}
            </dt>
            <dd
              class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
            >
              {{ lang.t().sponsorship.metrics.viewsRange }}
            </dd>
          </div>

          <div class="flex flex-col-reverse">
            <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
              {{ lang.t().sponsorship.metrics.durationLabel }}
            </dt>
            <dd
              class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
            >
              {{ lang.t().sponsorship.metrics.durationRange }}
            </dd>
          </div>
        </dl>
      </section>

      <!-- Audience Profile -->
      <section class="reveal-on-scroll max-w-[65ch]">
        <h2
          class="mt-0 mb-3 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ lang.t().sponsorship.audienceTitle }}
        </h2>
        <p class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ lang.t().sponsorship.audienceDesc }}
        </p>
      </section>

      <!-- Unified Sponsorship Signal Form (Two Semantic Fieldsets) -->
      <form (submit)="onSubmit(); $event.preventDefault()" class="reveal-on-scroll m-0" novalidate>
        <!-- Fieldset 1: Sponsorship Format Radio Selection -->
        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend
            class="mb-1.5 p-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ lang.t().sponsorship.formatsTitle }}
          </legend>
          <p class="mt-0 mb-6 text-base text-[var(--ink-secondary)]">
            {{ lang.t().sponsorship.formatsHint }}
          </p>

          <div
            class="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-shell)]"
          >
            @for (format of lang.t().sponsorship.formats; track format.name) {
              <label
                class="group grid w-full cursor-pointer grid-cols-1 gap-5 p-6 transition-colors duration-150 hover:bg-[var(--surface-hover)] has-[:focus-visible]:bg-[var(--surface-hover)] sm:p-8 md:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)] md:items-start md:gap-10"
                [class.bg-[var(--surface-hover)]]="sponsorModel().format === format.name"
                [style.boxShadow]="
                  sponsorModel().format === format.name
                    ? 'inset 4px 0 0 var(--brand-orange)'
                    : 'none'
                "
              >
                <div class="flex flex-col gap-1">
                  <span
                    class="block ps-10 text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand-orange)]"
                  >
                    {{ format.tag }}
                  </span>
                  <div class="flex items-center gap-4">
                    <input
                      type="radio"
                      [value]="format.name"
                      [formField]="sponsorForm.format"
                      (change)="onFormatChange()"
                      class="sr-only"
                    />
                    <span
                      class="inline-flex h-6 w-6 shrink-0 rounded-full border-2 transition-colors duration-150 group-has-[:focus-visible]:outline group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-[var(--focus-ring)]"
                      [class.border-[var(--ink-on-brand)]]="sponsorModel().format === format.name"
                      [class.bg-[var(--brand-orange)]]="sponsorModel().format === format.name"
                      [class.shadow-lg]="sponsorModel().format === format.name"
                      [class.border-[var(--border-subtle)]]="sponsorModel().format !== format.name"
                      [class.bg-transparent]="sponsorModel().format !== format.name"
                      [class.group-hover:border-[var(--brand-orange)]]="
                        sponsorModel().format !== format.name
                      "
                      aria-hidden="true"
                    ></span>
                    <span
                      class="block text-xl font-bold tracking-tight transition-colors duration-150 sm:text-2xl"
                      [class.text-[var(--brand-orange)]]="sponsorModel().format === format.name"
                      [class.text-[var(--ink-pure)]]="sponsorModel().format !== format.name"
                    >
                      {{ format.name }}
                    </span>
                  </div>
                </div>

                <div>
                  <p class="m-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                    {{ format.desc }}
                  </p>
                  <ul
                    class="mt-4 mb-0 list-none space-y-2 p-0 text-base text-[var(--ink-secondary)]"
                    role="list"
                  >
                    @for (point of format.points; track point) {
                      <li class="flex items-start gap-2.5">
                        <span
                          class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-orange)]"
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
        </fieldset>

        <!-- Fieldset 2: Contact Details (Revealed Once a Format Is Selected) -->
        @if (sponsorModel().format; as selected) {
          <fieldset
            id="sponsor-inquiry-form"
            class="mt-6 m-0 min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] p-6 sm:p-8"
          >
            <legend class="sr-only">
              {{ lang.t().sponsorship.form.titlePrefix }} {{ selected }}
            </legend>

            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h3 class="m-0 text-xl font-bold text-[var(--ink-pure)] sm:text-2xl">
                {{ lang.t().sponsorship.form.titlePrefix }} {{ selected }}
              </h3>
              <button
                type="button"
                (click)="clearFormat()"
                class="indicator-action inline-flex min-h-9 items-center px-0.5 text-sm cursor-pointer"
              >
                {{ lang.t().sponsorship.form.changeFormat }}
              </button>
            </div>

            @if (submitted()) {
              <div
                role="status"
                aria-live="polite"
                class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5"
              >
                <p class="m-0 text-base font-bold text-[var(--ink-pure)]">
                  {{ lang.t().sponsorship.form.successTitle }}
                </p>
                <p class="mt-1.5 mb-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                  {{ lang.t().sponsorship.form.successBody }}
                </p>
              </div>
            } @else {
              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <input
                  type="text"
                  [formField]="sponsorForm.website"
                  tabindex="-1"
                  autocomplete="off"
                  class="hidden"
                  aria-hidden="true"
                />

                <div class="flex flex-col gap-1.5">
                  <label for="sponsor-name" class="text-sm font-medium text-[var(--ink-primary)]">
                    {{ lang.t().sponsorship.form.nameLabel }}
                  </label>
                  <input
                    id="sponsor-name"
                    type="text"
                    [formField]="sponsorForm.name"
                    [placeholder]="lang.t().sponsorship.form.namePlaceholder"
                    class="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] px-3.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
                  />
                  @if (sponsorForm.name().touched() && sponsorForm.name().errors().length) {
                    <span class="text-sm text-[var(--brand-orange)]">
                      {{ errorMessage(sponsorForm.name().errors()[0].kind) }}
                    </span>
                  }
                </div>

                <div class="flex flex-col gap-1.5">
                  <label for="sponsor-email" class="text-sm font-medium text-[var(--ink-primary)]">
                    {{ lang.t().sponsorship.form.emailLabel }}
                  </label>
                  <input
                    id="sponsor-email"
                    type="email"
                    [formField]="sponsorForm.email"
                    [placeholder]="lang.t().sponsorship.form.emailPlaceholder"
                    class="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] px-3.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
                  />
                  @if (sponsorForm.email().touched() && sponsorForm.email().errors().length) {
                    <span class="text-sm text-[var(--brand-orange)]">
                      {{ errorMessage(sponsorForm.email().errors()[0].kind) }}
                    </span>
                  }
                </div>

                <div class="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    for="sponsor-message"
                    class="text-sm font-medium text-[var(--ink-primary)]"
                  >
                    {{ lang.t().sponsorship.form.messageLabel }}
                  </label>
                  <textarea
                    id="sponsor-message"
                    rows="4"
                    [formField]="sponsorForm.message"
                    [placeholder]="lang.t().sponsorship.form.messagePlaceholder"
                    class="min-h-32 resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] p-3.5 text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
                  ></textarea>
                  @if (sponsorForm.message().touched() && sponsorForm.message().errors().length) {
                    <span class="text-sm text-[var(--brand-orange)]">
                      {{ errorMessage(sponsorForm.message().errors()[0].kind) }}
                    </span>
                  }
                </div>

                <div class="flex justify-start sm:col-span-2">
                  <button type="submit" class="btn-primary">
                    {{ lang.t().sponsorship.form.submitLabel }}
                  </button>
                </div>
              </div>
            }
          </fieldset>
        }
      </form>

      <!-- Closing Questions Strip -->
      <section class="reveal-on-scroll flex flex-col items-start gap-5 pb-4">
        <div>
          <h2 class="mt-0 mb-1.5 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)]">
            {{ lang.t().sponsorship.ctaTitle }}
          </h2>
          <p class="m-0 max-w-[54ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
            {{ lang.t().sponsorship.ctaDesc }}
          </p>
        </div>

        <a [href]="linkedinUrl" target="_blank" rel="noopener noreferrer" class="btn-secondary">
          <app-icon name="linkedin" [size]="16" />
          <span>{{ lang.t().sponsorship.ctaLinkedin }}</span>
          <app-icon name="arrow-up-right" [size]="16" />
        </a>
      </section>
    </div>
  `
})
export class SponsorshipView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly stats = this.episodesRepo.stats();
  protected readonly linkedinUrl = PODCAST_LINKS.linkedin;
  protected readonly submitted = signal(false);

  protected readonly sponsorModel = signal({
    format: '',
    name: '',
    email: '',
    message: '',
    website: ''
  });

  protected readonly sponsorForm = form(this.sponsorModel, (s) => {
    required(s.format);
    required(s.name);
    required(s.email);
    email(s.email);
    required(s.message);
  });

  protected errorMessage(kind: string): string {
    return kind === 'email'
      ? this.lang.t().sponsorship.form.emailError
      : this.lang.t().sponsorship.form.requiredError;
  }

  protected onFormatChange(): void {
    this.submitted.set(false);
    if (typeof document !== 'undefined') {
      requestAnimationFrame(() => {
        document.getElementById('sponsor-inquiry-form')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });
      });
    }
  }

  protected clearFormat(): void {
    this.sponsorModel.update((m) => ({ ...m, format: '' }));
    this.submitted.set(false);
  }

  protected onSubmit(): void {
    submit(this.sponsorForm, async () => {
      if (this.sponsorModel().website) return;
      this.submitted.set(true);
    });
  }
}
