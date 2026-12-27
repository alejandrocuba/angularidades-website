import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { ContactForm } from '../../ui/contact-form/contact-form';

interface SponsorshipFormat {
  name: string;
  desc: string;
  points: string[];
}

@Component({
  selector: 'app-sponsorship-view',
  imports: [FormField, ContactForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-12 py-8 sm:gap-16 sm:py-12">
      <!-- Partner Brief Header (Static on Load, Left-Aligned) -->
      <header class="max-w-3xl">
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
          i18n="@@sponsorshipTitle"
        >
          Patrocina Angularidades
        </h1>
        <p
          class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@sponsorshipSubtitle"
        >
          Conecta con desarrolladores web, arquitectos frontend y líderes técnicos hispanohablantes
          en América, Europa y Asia que construyen productos y deciden sobre stack y tooling con IA
          y el framework de Angular.
        </p>
      </header>

      <!-- Sponsorship Format Selection + Reusable Contact Form -->
      <section aria-labelledby="sponsorship-formats-heading" class="reveal-on-scroll pb-4">
        <h2
          id="sponsorship-formats-heading"
          class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@sponsorshipFormatsTitle"
        >
          Formatos de sponsorship
        </h2>
        <p class="mt-2 mb-6 text-base text-[var(--ink-secondary)]" i18n="@@sponsorshipFormatsHint">
          Selecciona una opción para abrir el formulario de contacto correspondiente.
        </p>

        <div
          id="sponsorship-formats"
          role="radiogroup"
          aria-labelledby="sponsorship-formats-heading"
          class="obsidian-panel scroll-mt-20 grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-hidden md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          @for (format of formats; track format.name) {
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

        @if (formatModel().format; as selected) {
          <div class="mt-10">
            <app-contact-form
              fieldsetId="sponsor-inquiry-form"
              topic="sponsorship"
              [recipientEmail]="sponsorshipEmail"
              [subjectLabel]="selected"
              [heading]="formTitlePrefix() + ' ' + selected.toLowerCase()"
            />
          </div>
        }
      </section>
    </div>
  `
})
export class SponsorshipView {
  protected readonly sponsorshipEmail = PODCAST_LINKS.sponsorshipEmail;

  protected readonly formatModel = signal({ format: '' });
  protected readonly formatForm = form(this.formatModel, (s) => {
    required(s.format);
  });

  protected readonly formTitlePrefix = computed(
    () => $localize`:@@sponsorshipFormTitlePrefix:Solicitud de patrocinio para`
  );

  protected get formats(): SponsorshipFormat[] {
    return [
      {
        name: $localize`:@@sponsorshipFormat1Name:Banner en episodio`,
        desc: $localize`:@@sponsorshipFormat1Desc:Tu marca visible en momentos clave del episodio mediante un banner integrado en pantalla.`,
        points: [
          $localize`:@@sponsorshipFormat1Point1:Banner en puntos relevantes del episodio en YouTube`,
          $localize`:@@sponsorshipFormat1Point2:Enlace destacado en la descripción y en la ficha del episodio`,
          $localize`:@@sponsorshipFormat1Point3:Ideal para productos dev, eventos y lanzamientos`
        ]
      },
      {
        name: $localize`:@@sponsorshipFormat2Name:Bloque mid-roll`,
        desc: $localize`:@@sponsorshipFormat2Desc:Espacio editorial de 60 a 90 segundos en el punto de mayor retención para explicar el caso de uso real de tu producto.`,
        points: [
          $localize`:@@sponsorshipFormat2Point1:Integración contextual con la temática técnica`,
          $localize`:@@sponsorshipFormat2Point2:Mención en ficha web, YouTube, Spotify y Apple Podcasts`,
          $localize`:@@sponsorshipFormat2Point3:Código de seguimiento / UTM dedicado`
        ]
      },
      {
        name: $localize`:@@sponsorshipFormat3Name:Episodio dedicado`,
        desc: $localize`:@@sponsorshipFormat3Desc:Un episodio técnico profundo junto a tu equipo de ingeniería explorando arquitectura, tooling o casos reales.`,
        points: [
          $localize`:@@sponsorshipFormat3Point1:Entrevista técnica sin tono publicitario artificial`,
          $localize`:@@sponsorshipFormat3Point2:Clips y difusión orgánica en comunidad Angular`,
          $localize`:@@sponsorshipFormat3Point3:Presencia permanente en el archivo de angularidades.com`
        ]
      }
    ];
  }

  protected onFormatChange(): void {
    if (typeof document !== 'undefined') {
      const isDesktop =
        typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches;
      requestAnimationFrame(() => {
        const targetId = isDesktop ? 'sponsorship-formats' : 'sponsor-inquiry-form-heading';
        document.getElementById(targetId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        const nameInput = document.getElementById(
          'sponsor-inquiry-form-name'
        ) as HTMLInputElement | null;
        nameInput?.focus({ preventScroll: isDesktop });
      });
    }
  }
}
