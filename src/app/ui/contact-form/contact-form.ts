import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { BrandIcon } from '../icons/brand-icons';

const CONTACT_ENDPOINT = '/api/contact';
const TURNSTILE_SITEKEY = '0x4AAAAAAG_XbzMVLe2QVmg8';
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme?: 'dark' | 'light' | 'auto';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileScriptPromise: Promise<TurnstileApi | null> | null = null;

function loadTurnstile(): Promise<TurnstileApi | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.turnstile ?? null);
    script.onerror = () => {
      turnstileScriptPromise = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return turnstileScriptPromise;
}

@Component({
  selector: 'app-contact-form',
  imports: [FormField, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (heading() || showChangeAction()) {
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        @if (heading()) {
          <h3
            [id]="fieldsetId() + '-heading'"
            class="m-0 scroll-mt-20 text-xl font-bold tracking-[-0.015em] text-[var(--ink-pure)] sm:text-2xl"
          >
            {{ heading() }}
          </h3>
        }
        @if (showChangeAction()) {
          <button
            type="button"
            (click)="changeAction.emit()"
            class="indicator-action inline-flex min-h-11 items-center px-0.5 text-sm cursor-pointer"
          >
            {{ changeActionLabel() }}
          </button>
        }
      </div>
    }

    <div [id]="fieldsetId()" class="obsidian-panel m-0 min-w-0 p-6 sm:p-8">
      @if (submitted()) {
        <div
          role="status"
          aria-live="polite"
          class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5"
        >
          <p class="m-0 text-base font-bold text-[var(--ink-pure)]" i18n="@@formSuccessTitle">
            Mensaje enviado
          </p>
          <p
            class="mt-1.5 mb-0 text-base leading-[1.6] text-[var(--ink-secondary)]"
            i18n="@@formSuccessBody"
          >
            Gracias por escribirnos. Recibimos tu mensaje y te responderemos lo antes posible.
          </p>
          @if (!hasEndpoint) {
            <a [href]="mailtoHref()" class="btn-secondary mt-4" i18n="@@formMailtoAction">
              Abrir correo con mi solicitud
            </a>
          }
        </div>
      } @else {
        <form
          (submit)="onSubmit(); $event.preventDefault()"
          [attr.aria-labelledby]="heading() ? fieldsetId() + '-heading' : null"
          class="m-0 grid grid-cols-1 gap-5 sm:grid-cols-2"
          novalidate
        >
          <input
            type="text"
            [formField]="contactForm.website"
            tabindex="-1"
            autocomplete="off"
            class="hidden"
            aria-hidden="true"
          />

          <div class="flex flex-col gap-1.5">
            <label
              [for]="fieldsetId() + '-name'"
              class="text-sm font-medium text-[var(--ink-primary)]"
              i18n="@@formNameLabel"
            >
              Nombre
            </label>
            <input
              [id]="fieldsetId() + '-name'"
              type="text"
              [formField]="contactForm.name"
              i18n-placeholder="@@formNamePlaceholder"
              placeholder="Nombre o empresa"
              class="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] px-3.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
            />
            @if (contactForm.name().touched() && contactForm.name().errors().length) {
              <span class="text-sm text-[var(--brand-orange)]">
                {{ errorMessage(contactForm.name().errors()[0].kind) }}
              </span>
            }
          </div>

          <div class="flex flex-col gap-1.5">
            <label
              [for]="fieldsetId() + '-email'"
              class="text-sm font-medium text-[var(--ink-primary)]"
              i18n="@@formEmailLabel"
            >
              Correo electrónico
            </label>
            <input
              [id]="fieldsetId() + '-email'"
              type="email"
              [formField]="contactForm.email"
              i18n-placeholder="@@formEmailPlaceholder"
              placeholder="nombre@dominio.com"
              class="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] px-3.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
            />
            @if (contactForm.email().touched() && contactForm.email().errors().length) {
              <span class="text-sm text-[var(--brand-orange)]">
                {{ errorMessage(contactForm.email().errors()[0].kind) }}
              </span>
            }
          </div>

          <div class="flex flex-col gap-1.5 sm:col-span-2">
            <label
              [for]="fieldsetId() + '-message'"
              class="text-sm font-medium text-[var(--ink-primary)]"
              i18n="@@formMessageLabel"
            >
              Mensaje
            </label>
            <textarea
              [id]="fieldsetId() + '-message'"
              rows="4"
              [formField]="contactForm.message"
              [placeholder]="messagePlaceholder() || defaultMessagePlaceholder()"
              class="min-h-32 resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] p-3.5 text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
            ></textarea>
            @if (contactForm.message().touched() && contactForm.message().errors().length) {
              <span class="text-sm text-[var(--brand-orange)]">
                {{ errorMessage(contactForm.message().errors()[0].kind) }}
              </span>
            }
          </div>

          @if (hasEndpoint) {
            <div #turnstileContainer class="sm:col-span-2"></div>
          }

          @if (submitError(); as errorKind) {
            <p role="alert" class="m-0 text-sm text-[var(--brand-orange)] sm:col-span-2">
              @if (errorKind === 'turnstile') {
                <ng-container i18n="@@formTurnstileError"
                  >Por favor, completa la verificación antes de enviar.</ng-container
                >
              } @else {
                <ng-container i18n="@@formErrorBodyStart"
                  >No se pudo enviar la solicitud. Intenta de nuevo o </ng-container
                ><a
                  [href]="linkedinUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                  ><span i18n="@@formErrorBodyLinkLabel">escríbenos por LinkedIn</span
                  ><app-icon
                    name="arrow-up-right"
                    [size]="13"
                    class="shrink-0 text-[var(--ink-muted)]" /></a
                ><ng-container i18n="@@formErrorBodyEnd">.</ng-container>
              }
            </p>
          }

          <div class="flex justify-start sm:col-span-2">
            <button
              type="submit"
              class="btn-primary"
              [disabled]="isSubmitting()"
              [attr.aria-busy]="isSubmitting()"
            >
              <app-icon
                [name]="isSubmitting() ? 'spinner' : 'send'"
                [size]="16"
                [class.motion-safe:animate-spin]="isSubmitting()"
              />
              <span>{{ submitButtonLabel }}</span>
            </button>
          </div>
        </form>
      }
    </div>
  `
})
export class ContactForm {
  private readonly destroyRef = inject(DestroyRef);

  readonly fieldsetId = input<string>('contact-form');
  readonly topic = input<'sponsorship' | 'general'>('general');
  readonly recipientEmail = input.required<string>();
  readonly subjectLabel = input.required<string>();
  readonly heading = input<string>('');
  readonly messagePlaceholder = input<string>('');
  readonly showChangeAction = input<boolean>(false);
  readonly changeActionLabel = input<string>('');
  readonly changeAction = output<void>();

  private readonly turnstileContainer = viewChild<ElementRef<HTMLElement>>('turnstileContainer');
  private turnstileWidgetId: string | null = null;
  private turnstileToken = '';

  protected readonly hasEndpoint = Boolean(CONTACT_ENDPOINT);
  protected readonly linkedinUrl = PODCAST_LINKS.linkedin;
  protected readonly submitted = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly submitError = signal<'turnstile' | 'network' | null>(null);

  protected readonly defaultMessagePlaceholder = computed(
    () =>
      $localize`:@@formMessagePlaceholder:Cuéntame sobre tu producto, fechas estimadas y objetivos.`
  );

  protected get submitButtonLabel(): string {
    return this.isSubmitting()
      ? $localize`:@@formSendingLabel:Enviando...`
      : $localize`:@@formSubmitLabel:Enviar`;
  }

  protected readonly contactModel = signal({
    name: '',
    email: '',
    message: '',
    website: ''
  });

  protected readonly contactForm = form(this.contactModel, (s) => {
    required(s.name);
    required(s.email);
    email(s.email);
    required(s.message);
  });

  protected readonly mailtoHref = computed(() => {
    const m = this.contactModel();
    const subject = encodeURIComponent(`[Angularidades] ${this.subjectLabel()} - ${m.name}`);
    const body = encodeURIComponent(`${m.message}\n\n${m.name}\n${m.email}`);
    return `mailto:${this.recipientEmail()}?subject=${subject}&body=${body}`;
  });

  constructor() {
    if (this.hasEndpoint) {
      afterNextRender(() => {
        void this.mountTurnstile();
      });
    }

    this.destroyRef.onDestroy(() => {
      if (this.turnstileWidgetId && typeof window !== 'undefined') {
        window.turnstile?.remove(this.turnstileWidgetId);
        this.turnstileWidgetId = null;
      }
    });
  }

  private async mountTurnstile(): Promise<void> {
    const el = this.turnstileContainer()?.nativeElement;
    if (!el || this.turnstileWidgetId) return;
    const api = await loadTurnstile();
    if (!api || !this.turnstileContainer()?.nativeElement) return;
    this.turnstileWidgetId = api.render(el, {
      sitekey: TURNSTILE_SITEKEY,
      action: this.topic(),
      theme: 'dark',
      callback: (token) => {
        this.turnstileToken = token;
        if (this.submitError() === 'turnstile') {
          this.submitError.set(null);
        }
      },
      'expired-callback': () => {
        this.turnstileToken = '';
      },
      'error-callback': () => {
        this.turnstileToken = '';
      }
    });
  }

  private resetTurnstile(): void {
    this.turnstileToken = '';
    if (this.turnstileWidgetId && typeof window !== 'undefined') {
      window.turnstile?.reset(this.turnstileWidgetId);
    }
  }

  protected errorMessage(kind: string): string {
    return kind === 'email'
      ? $localize`:@@formEmailError:Introduce un correo electrónico válido.`
      : $localize`:@@formRequiredError:Este campo es obligatorio.`;
  }

  protected onSubmit(): void {
    if (this.isSubmitting()) return;
    submit(this.contactForm, async () => {
      const m = this.contactModel();
      if (m.website) return;
      this.submitError.set(null);

      if (!this.hasEndpoint) {
        if (typeof window !== 'undefined') {
          window.location.href = this.mailtoHref();
        }
        this.submitted.set(true);
        return;
      }

      if (!this.turnstileToken) {
        this.submitError.set('turnstile');
        return;
      }

      this.isSubmitting.set(true);
      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: this.topic(),
            subject: this.subjectLabel(),
            name: m.name,
            email: m.email,
            message: m.message,
            'cf-turnstile-response': this.turnstileToken
          })
        });
        if (!res.ok) throw new Error('Request failed');
        this.submitted.set(true);
      } catch {
        this.submitError.set('network');
      } finally {
        this.isSubmitting.set(false);
        this.resetTurnstile();
      }
    });
  }
}
