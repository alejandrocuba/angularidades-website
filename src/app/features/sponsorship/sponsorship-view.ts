import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { EpisodesRepository } from '../../data/episodes';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { ContactForm } from '../../ui/contact-form/contact-form';
import { SponsorshipMetrics } from './sponsorship-metrics';

@Component({
  selector: 'app-sponsorship-view',
  imports: [FormField, SponsorshipMetrics, ContactForm],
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

      <app-sponsorship-metrics [stats]="stats" />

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

      <!-- Sponsorship Format Selection + Reusable Contact Form -->
      <section class="reveal-on-scroll pb-4">
        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend
            class="mb-1.5 p-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          >
            {{ lang.t().sponsorship.formatsTitle }}
          </legend>
          <p class="mt-0 mb-6 text-base text-[var(--ink-secondary)]">
            {{ lang.t().sponsorship.formatsHint }}
          </p>

          <div class="obsidian-panel divide-y divide-[var(--border-hairline)] overflow-hidden">
            @for (format of lang.t().sponsorship.formats; track format.name) {
              <label
                class="group grid w-full cursor-pointer grid-cols-1 gap-5 p-6 transition-colors duration-150 hover:bg-[var(--surface-hover)] has-[:focus-visible]:bg-[var(--surface-hover)] sm:p-8 md:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)] md:items-start md:gap-10"
                [class.bg-[var(--surface-hover)]]="formatModel().format === format.name"
                [style.boxShadow]="
                  formatModel().format === format.name
                    ? 'inset 4px 0 0 var(--brand-orange)'
                    : 'none'
                "
              >
                <div class="flex flex-col gap-1">
                  <span
                    class="block ps-10 text-sm font-bold uppercase tracking-[0.14em] text-[var(--brand-orange)]"
                  >
                    {{ format.tag }}
                  </span>
                  <div class="flex items-center gap-4">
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
                    <span
                      class="block text-xl font-bold tracking-tight transition-colors duration-150 sm:text-2xl"
                      [class.text-[var(--brand-orange)]]="formatModel().format === format.name"
                      [class.text-[var(--ink-pure)]]="formatModel().format !== format.name"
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

        @if (formatModel().format; as selected) {
          <div class="mt-6">
            <app-contact-form
              fieldsetId="sponsor-inquiry-form"
              topic="sponsorship"
              [recipientEmail]="sponsorshipEmail"
              [subjectLabel]="selected"
              [heading]="lang.t().sponsorship.form.titlePrefix + ' ' + selected"
              [showChangeAction]="true"
              [changeActionLabel]="lang.t().sponsorship.form.changeFormat"
              (changeAction)="clearFormat()"
            />
          </div>
        }
      </section>
    </div>
  `
})
export class SponsorshipView {
  private readonly episodesRepo = inject(EpisodesRepository);
  protected readonly lang = inject(LanguageStore);
  protected readonly stats = this.episodesRepo.stats();
  protected readonly sponsorshipEmail = PODCAST_LINKS.sponsorshipEmail;

  protected readonly formatModel = signal({ format: '' });
  protected readonly formatForm = form(this.formatModel, (s) => {
    required(s.format);
  });

  protected onFormatChange(): void {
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
    this.formatModel.set({ format: '' });
  }
}
