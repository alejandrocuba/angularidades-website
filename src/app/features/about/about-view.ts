import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOST_PROFILE, PODCAST_LINKS } from '../../data/podcast-meta';
import { injectAppLocale, localePath } from '../../i18n/locale-routes';
import { ContactForm } from '../../ui/contact-form/contact-form';
import { BrandIcon } from '../../ui/icons/brand-icons';

interface ProductionItem {
  name: string;
  role: string;
  href: string;
  affiliate?: boolean;
}

interface CliCommand {
  cmd: string;
  desc: string;
}

@Component({
  selector: 'app-about-view',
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="mx-auto flex w-full max-w-3xl flex-col gap-16 py-8 sm:gap-20 sm:py-12">
      <!-- Editorial Article Opening (Static on Load, Left-Aligned) -->
      <header>
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
          i18n="@@aboutTitle"
        >
          Acerca de Angularidades
        </h1>

        <p
          class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@aboutSubtitle"
        >
          Un podcast que conecta las voces alrededor del framework de Angular en la comunidad
          hispanohablante.
        </p>

        <h2
          class="mt-10 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@aboutOriginTitle"
        >
          Cómo empezó todo
        </h2>

        <p class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          <ng-container i18n="@@aboutOriginP1Start"
            >A principios de 2023, mientras ejercía como coorganizador del </ng-container
          ><a
            href="https://www.meetup.com/angularcommunity/"
            target="_blank"
            rel="noopener noreferrer"
            class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
            ><span i18n="@@aboutOriginMeetupLabel">Angular Community Meetup</span
            ><app-icon
              name="arrow-up-right"
              [size]="14"
              class="shrink-0 text-[var(--ink-muted)]" /></a
          ><ng-container i18n="@@aboutOriginP1End"
            >, Alejandro Cuba Ruiz preparó un crucigrama titulado "Angularidades" como actividad de
            respaldo para sus eventos.</ng-container
          >
        </p>

        <p
          class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@aboutOriginP2"
        >
          A finales de julio de ese año se decidió dar vida a ese nombre como podcast para abrir un
          espacio que faltaba en la comunidad hispanohablante de Angular. En agosto comenzaron a
          salir al aire los cinco primeros episodios, con el apoyo de los demás organizadores del
          Angular Community Meetup que aceptaron sumarse como primeros invitados.
        </p>

        <figure class="mx-0 mt-10 mb-0">
          <img
            ngSrc="garageband-keyboard"
            ngSrcset="480w, 768w, 1024w"
            sizes="(min-width: 768px) 768px, 100vw"
            i18n-alt="@@aboutStoryImageAlt"
            alt="Teclado MIDI blanco usado para componer la música de intro y outro de Angularidades en GarageBand"
            width="768"
            height="576"
            class="aspect-[16/9] w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
          />
          <figcaption class="mt-3 text-sm text-[var(--ink-muted)]" i18n="@@aboutStoryImageCaption">
            Arturia KeyLab Essential 88 con el que Alejandro compuso la música original del intro y
            outro del podcast en GarageBand.
          </figcaption>
        </figure>

        <h2
          class="mt-12 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@aboutOriginTodayTitle"
        >
          El proyecto hoy en día
        </h2>

        <p
          class="m-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@aboutOriginP3"
        >
          Desde entonces, el proyecto ha reunido a decenas de referentes del ecosistema Angular
          desde múltiples lugares del mundo. Algunos episodios incluso se han grabado
          presencialmente en estudio gracias al apoyo de Google y de ng-conf, consolidando al
          podcast como uno de los espacios donde convergen las voces en torno al framework de
          Angular.
        </p>

        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          <ng-container i18n="@@aboutFollowUpdatesStart"
            >Para enterarte de los nuevos episodios y novedades, puedes seguirnos en </ng-container
          ><a
            [href]="links.youtube"
            target="_blank"
            rel="noopener noreferrer"
            class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
            ><span i18n="@@aboutFollowYoutubeLabel">YouTube</span
            ><app-icon
              name="arrow-up-right"
              [size]="14"
              class="shrink-0 text-[var(--ink-muted)]" /></a
          ><ng-container i18n="@@aboutFollowUpdatesMiddle"
            >, en tu plataforma de podcast favorita y a través de nuestra página de </ng-container
          ><a
            [href]="links.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            class="indicator-action inline-flex items-center gap-1 whitespace-nowrap align-baseline"
            ><span i18n="@@aboutFollowLinkedinLabel">LinkedIn</span
            ><app-icon
              name="arrow-up-right"
              [size]="14"
              class="shrink-0 text-[var(--ink-muted)]" /></a
          ><ng-container i18n="@@aboutFollowUpdatesEnd">.</ng-container>
        </p>

        <p class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          <ng-container i18n="@@aboutCollaborateIntroStart">Si quieres</ng-container>
          <a
            [routerLink]="sponsorshipRoute"
            class="indicator-action indicator-action--inline"
            i18n="@@aboutCollaborateSponsorLink"
            >apoyar el podcast como patrocinador</a
          ><ng-container i18n="@@aboutCollaborateIntroEnd"
            >, participar como invitado en un episodio o colaborar con el proyecto,
            contáctanos:</ng-container
          >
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
            <span i18n="@@aboutCollaborateButton">Enviar mensaje</span>
          </button>
        </div>

        @if (showContactForm()) {
          <div class="mt-6">
            <app-contact-form
              fieldsetId="about-contact-form"
              topic="general"
              [recipientEmail]="links.contactEmail"
              [subjectLabel]="collaborateFormTitle()"
              [heading]="collaborateFormTitle()"
              [messagePlaceholder]="collaborateFormPlaceholder()"
            />
          </div>
        }
      </header>

      <!-- Behind the Scenes (Obsidian Spec List) -->
      <section class="reveal-on-scroll">
        <h2
          class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@aboutProductionTitle"
        >
          Detrás de la escena
        </h2>
        <p
          class="mt-2.5 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@aboutProductionDesc"
        >
          Herramientas de grabación y flujo editorial utilizados en cada episodio de Angularidades.
        </p>

        <dl
          class="obsidian-panel mt-6 mb-0 divide-y divide-[var(--border-hairline)] overflow-hidden"
        >
          @for (item of productionItems; track item.name) {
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
        <p class="mt-3 mb-0 text-sm text-[var(--ink-muted)]" i18n="@@aboutProductionAffiliateNote">
          * Enlace de afiliado. Si te registras a través de él, apoyas la producción del podcast sin
          costo adicional para ti.
        </p>
      </section>

      <!-- Angularidades CLI Section -->
      <section id="angularidades-cli" class="reveal-on-scroll">
        <h2
          class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@cliTitle"
        >
          Angularidades CLI
        </h2>
        <p
          class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@cliSubtitle"
        >
          La herramienta de línea de comandos que impulsa la planificación, postproducción y
          publicación de cada episodio de Angularidades.
        </p>
        <p
          class="mt-4 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
          i18n="@@cliWorkflowBody"
        >
          Todo comienza antes de grabar, generando el guion técnico en 0_planner/script.md a partir
          del perfil del invitado. Una vez terminada la entrevista, los subtítulos se dividen, se
          ajustan con vocabulario específico de Angular y se validan al 100%. Finalmente, un solo
          comando sincroniza los metadatos y la transcripción definitiva en español directamente con
          YouTube Data API v3.
        </p>

        <div class="mt-6">
          <a [href]="links.cliRepo" target="_blank" rel="noopener noreferrer" class="btn-primary">
            <app-icon name="github" [size]="17" />
            <span i18n="@@cliViewOnGithub">Ver en GitHub</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>

        <h3
          class="mt-10 mb-4 text-xl font-bold tracking-[-0.015em] text-[var(--ink-pure)]"
          i18n="@@cliCommandsTitle"
        >
          Comandos principales
        </h3>
        <ul
          class="obsidian-panel m-0 list-none divide-y divide-[var(--border-hairline)] overflow-hidden p-0"
          role="list"
        >
          @for (item of cliCommands; track item.cmd) {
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
                {{ item.desc }}
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Behind the Mic (Host Portrait & Narrative Bio) -->
      <section class="reveal-on-scroll pb-4">
        <h2
          class="m-0 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
          i18n="@@aboutHostTitle"
        >
          Detrás del micrófono
        </h2>

        <div
          class="mt-8 grid grid-cols-1 items-start gap-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-10"
        >
          <figure class="m-0">
            <img
              ngSrc="alejandro-cuba"
              ngSrcset="240w, 480w"
              sizes="(min-width: 640px) 192px, 176px"
              i18n-alt="@@aboutHostImageAlt"
              alt="Retrato de Alejandro Cuba Ruiz al aire libre"
              width="480"
              height="360"
              class="aspect-square w-44 rounded-2xl border border-[var(--border-subtle)] object-cover object-top sm:w-full"
            />
          </figure>

          <div>
            <h3 class="m-0 text-xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-2xl">
              {{ host.name }}
            </h3>
            <p
              class="mt-3 mb-0 text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
              i18n="@@aboutHostBio"
            >
              Host de Angularidades, ingeniero principal frontend y Google Developer Expert. Vive en
              Miami Beach y está especializado en arquitectura web moderna y optimización de
              rendimiento web.
            </p>
            <div class="mt-4">
              <a
                [href]="host.website"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex min-h-11 items-center gap-1.5 text-base sm:text-lg"
              >
                <span i18n="@@aboutHostWebsiteLabel">alejandrocuba.com</span>
                <app-icon name="arrow-up-right" [size]="16" class="text-[var(--ink-muted)]" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  `
})
export class AboutView {
  private readonly destroyRef = inject(DestroyRef);
  private readonly locale = injectAppLocale();
  protected readonly host = HOST_PROFILE;
  protected readonly links = PODCAST_LINKS;
  protected readonly sponsorshipRoute = localePath('/sponsorship', this.locale);
  protected readonly showContactForm = signal(false);
  protected readonly copiedKey = signal<string | null>(null);

  private copyTimer?: ReturnType<typeof setTimeout>;

  protected readonly collaborateFormTitle = computed(
    () => $localize`:@@aboutCollaborateFormTitle:Colaborar o participar como invitado`
  );

  protected readonly collaborateFormPlaceholder = computed(
    () =>
      $localize`:@@aboutCollaborateFormPlaceholder:Cuéntanos tu idea, tema propuesto o cómo te gustaría colaborar con el podcast.`
  );

  protected get productionItems(): ProductionItem[] {
    return [
      {
        name: 'Riverside',
        role: $localize`:@@aboutProdRiversideRole:Grabación remota en alta calidad y producción en línea.`,
        href: 'https://affiliate.riverside.com/7o7a3rl49o2z',
        affiliate: true
      },
      {
        name: 'Insta360 Link 2C',
        role: $localize`:@@aboutProdInsta360Role:Cámara para captura de video en episodios online y presenciales.`,
        href: 'https://www.insta360.com/product/insta360-link2'
      },
      {
        name: 'Audio-Technica ATR2500x',
        role: $localize`:@@aboutProdAtr2500xRole:Micrófono con compresor para una voz limpia.`,
        href: 'https://www.audio-technica.com/en-us/atr2500x-usb'
      },
      {
        name: 'Arturia KeyLab Essential 88',
        role: $localize`:@@aboutProdArturiaRole:Teclado MIDI con el que se compuso la música original del intro y outro en GarageBand.`,
        href: 'https://www.amazon.com/dp/B09495STB8'
      },
      {
        name: 'Notion',
        role: $localize`:@@aboutProdNotionRole:Planificación, historial de invitados y páginas compartidas con la estructura del episodio para recibir feedback antes de grabar.`,
        href: 'https://www.notion.so/'
      },
      {
        name: 'Angularidades CLI',
        role: $localize`:@@aboutProdCliRole:Gestión de contenido, estructuración en YouTube y publicación automatizada.`,
        href: 'https://github.com/alejandrocuba/angularidades-cli'
      }
    ];
  }

  protected get cliCommands(): CliCommand[] {
    return [
      {
        cmd: 'angularidades scaffold <episode>',
        desc: $localize`:@@cliCmdScaffoldDesc:Crea la estructura de carpetas del episodio y descarga subtítulos iniciales desde YouTube.`
      },
      {
        cmd: 'angularidades doctor <episode>',
        desc: $localize`:@@cliCmdDoctorDesc:Ejecuta diagnósticos de conectividad, credenciales OAuth2 y alineación de metadatos.`
      },
      {
        cmd: 'angularidades publish <episode> --dry-run',
        desc: $localize`:@@cliCmdPublishDesc:Previsualiza el payload exacto antes de sincronizar títulos, notas y transcripciones.`
      },
      {
        cmd: 'angularidades completion',
        desc: $localize`:@@cliCmdCompletionDesc:Genera autocompletado dinámico en Zsh para comandos, alias y números de episodio.`
      }
    ];
  }

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected copyAriaLabel(cmd: string): string {
    if (this.copiedKey() === cmd) {
      return $localize`:@@cliCommandCopied:Comando copiado`;
    }
    return `${$localize`:@@cliCopyCommandPrefix:Copiar `}${cmd}`;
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
      requestAnimationFrame(() => {
        document.getElementById('about-contact-form')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });
      });
    }
  }
}
