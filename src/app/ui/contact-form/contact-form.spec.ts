import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from './contact-form';

describe('ContactForm', () => {
  let fixture: ComponentFixture<ContactForm>;

  beforeEach(async () => {
    vi.stubGlobal('turnstile', {
      render: (_el: HTMLElement, opts: { callback?: (token: string) => void }) => {
        opts.callback?.('test-token');
        return 'widget-1';
      },
      reset: vi.fn(),
      remove: vi.fn()
    });

    await TestBed.configureTestingModule({
      imports: [ContactForm]
    }).compileComponents();

    fixture = TestBed.createComponent(ContactForm);
    fixture.componentRef.setInput('recipientEmail', 'hola@angularidades.com');
    fixture.componentRef.setInput('subjectLabel', 'Consulta');
    fixture.detectChanges();
  });

  it('shows required errors when submitted empty', async () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Este campo es obligatorio.');
  });

  it('submits valid data and renders confirmation status', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const el = fixture.nativeElement as HTMLElement;
    const nameInput = el.querySelector(
      'input[type="text"]:not([tabindex="-1"])'
    ) as HTMLInputElement;
    const emailInput = el.querySelector('input[type="email"]') as HTMLInputElement;
    const messageInput = el.querySelector('textarea') as HTMLTextAreaElement;

    nameInput.value = 'Ada';
    nameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'ada@example.com';
    emailInput.dispatchEvent(new Event('input'));
    messageInput.value = 'Hola desde pruebas';
    messageInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const status = el.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Mensaje enviado');
    expect(status?.classList.contains('border')).toBe(false);
  });

  it('reopens form with preserved values and remounts Turnstile when subjectLabel changes', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const el = fixture.nativeElement as HTMLElement;
    const nameInput = el.querySelector(
      'input[type="text"]:not([tabindex="-1"])'
    ) as HTMLInputElement;
    const emailInput = el.querySelector('input[type="email"]') as HTMLInputElement;
    const messageInput = el.querySelector('textarea') as HTMLTextAreaElement;

    nameInput.value = 'Ada';
    nameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'ada@example.com';
    emailInput.dispatchEvent(new Event('input'));
    messageInput.value = 'Consulta inicial';
    messageInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('[role="status"]')).not.toBeNull();

    fixture.componentRef.setInput('subjectLabel', 'Episodio dedicado');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('[role="status"]')).toBeNull();
    const reopenedName = el.querySelector(
      'input[type="text"]:not([tabindex="-1"])'
    ) as HTMLInputElement;
    const reopenedEmail = el.querySelector('input[type="email"]') as HTMLInputElement;
    const reopenedMessage = el.querySelector('textarea') as HTMLTextAreaElement;

    expect(reopenedName.value).toBe('Ada');
    expect(reopenedEmail.value).toBe('ada@example.com');
    expect(reopenedMessage.value).toBe('Consulta inicial');
    expect(window.turnstile?.remove).toHaveBeenCalledWith('widget-1');
  });
});
