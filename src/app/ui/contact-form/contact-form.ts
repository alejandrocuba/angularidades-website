import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild
} from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { BrandIcon } from '../icons/brand-icons';
import { loadTurnstile } from './turnstile-loader';

const CONTACT_ENDPOINT = '/api/contact';
const TURNSTILE_SITEKEY = '0x4AAAAAAG_XbzMVLe2QVmg8';

@Component({
  selector: 'app-contact-form',
  imports: [FormField, BrandIcon],
  template: `
    @if (heading() || showChangeAction()) {
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        @if (heading()) {
          <h3
            #headingEl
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
        <div role="status" aria-live="polite">
          <p class="m-0 text-base font-bold text-[var(--ink-pure)]">Mensaje enviado</p>
          <p class="mt-1.5 mb-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
            Gracias por escribirnos. Recibimos tu mensaje y te responderemos lo antes posible.
          </p>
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
            >
              Nombre
            </label>
            <input
              #nameInput
              [id]="fieldsetId() + '-name'"
              type="text"
              [formField]="contactForm.name"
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
            >
              Correo electrónico
            </label>
            <input
              [id]="fieldsetId() + '-email'"
              type="email"
              [formField]="contactForm.email"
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
            >
              Mensaje
            </label>
            <textarea
              [id]="fieldsetId() + '-message'"
              rows="4"
              [formField]="contactForm.message"
              [placeholder]="messagePlaceholder() || defaultMessagePlaceholder"
              class="min-h-32 resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] p-3.5 text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
            ></textarea>
            @if (contactForm.message().touched() && contactForm.message().errors().length) {
              <span class="text-sm text-[var(--brand-orange)]">
                {{ errorMessage(contactForm.message().errors()[0].kind) }}
              </span>
            }
          </div>

          <div #turnstileContainer class="sm:col-span-2"></div>

          @if (submitError(); as errorKind) {
            <p role="alert" class="m-0 text-sm text-[var(--brand-orange)] sm:col-span-2">
              @if (errorKind === 'turnstile') {
                Por favor, completa la verificación antes de enviar.
              } @else {
                No se pudo enviar la solicitud. Intenta de nuevo o
                <a
                  [href]="linkedinUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                  ><span>escríbenos por LinkedIn</span
                  ><app-icon
                    name="arrow-up-right"
                    [size]="13"
                    class="shrink-0 text-[var(--ink-muted)]" /></a
                >.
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
              <span>{{ submitButtonLabel() }}</span>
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
  readonly subjectLabel = input.required<string>();
  readonly heading = input<string>('');
  readonly messagePlaceholder = input<string>('');
  readonly showChangeAction = input<boolean>(false);
  readonly changeActionLabel = input<string>('');
  readonly focusTrigger = input<{ nonce: number; mode: 'desktop' | 'mobile' } | null>(null);
  readonly changeAction = output<void>();

  private readonly headingEl = viewChild<ElementRef<HTMLElement>>('headingEl');
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  private readonly turnstileContainer = viewChild<ElementRef<HTMLElement>>('turnstileContainer');
  private turnstileWidgetId: string | null = null;
  private turnstileToken = '';
  private lastFocusNonce = 0;
  private destroyed = false;

  protected readonly linkedinUrl = PODCAST_LINKS.linkedin;
  protected readonly submitted = linkedSignal<string, boolean>({
    source: this.subjectLabel,
    computation: () => false
  });
  protected readonly isSubmitting = signal(false);
  protected readonly submitError = linkedSignal<string, 'turnstile' | 'network' | null>({
    source: this.subjectLabel,
    computation: () => null
  });

  protected readonly defaultMessagePlaceholder =
    'Cuéntanos sobre tu producto, fecha estimada y objetivos.';

  protected readonly submitButtonLabel = computed(() =>
    this.isSubmitting() ? 'Enviando...' : 'Enviar'
  );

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

  constructor() {
    afterRenderEffect(() => {
      const req = this.focusTrigger();
      if (!req || req.nonce === this.lastFocusNonce) return;
      const nameEl = this.nameInput()?.nativeElement;
      if (!nameEl) return;
      this.lastFocusNonce = req.nonce;
      if (req.mode === 'mobile') {
        this.scrollToHeading({ behavior: 'smooth', block: 'start' });
        this.focusName({ preventScroll: false });
      } else {
        this.focusName({ preventScroll: true });
      }
    });

    afterRenderEffect(() => {
      const el = this.turnstileContainer()?.nativeElement;
      if (!el) {
        this.removeTurnstile();
        return;
      }
      void this.mountTurnstile();
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.removeTurnstile();
    });
  }

  scrollToHeading(options?: ScrollIntoViewOptions): void {
    this.headingEl()?.nativeElement.scrollIntoView(options);
  }

  focusName(options?: FocusOptions): void {
    this.nameInput()?.nativeElement.focus(options);
  }

  private removeTurnstile(): void {
    this.turnstileToken = '';
    if (this.turnstileWidgetId && typeof window !== 'undefined') {
      window.turnstile?.remove(this.turnstileWidgetId);
      this.turnstileWidgetId = null;
    }
  }

  private async mountTurnstile(): Promise<void> {
    const el = this.turnstileContainer()?.nativeElement;
    if (!el || this.turnstileWidgetId || this.destroyed) return;
    const api = await loadTurnstile();
    if (!api || this.destroyed || !this.turnstileContainer()?.nativeElement) return;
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
      ? 'Introduce un correo electrónico válido.'
      : 'Este campo es obligatorio.';
  }

  protected onSubmit(): void {
    if (this.isSubmitting()) return;
    submit(this.contactForm, async () => {
      const m = this.contactModel();
      if (m.website) return;
      this.submitError.set(null);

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
        if (!this.submitted()) {
          this.resetTurnstile();
        }
      }
    });
  }
}
