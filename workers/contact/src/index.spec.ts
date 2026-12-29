import { beforeEach, describe, expect, it, vi } from 'vitest';

const sentMessages: { from: string; to: string; raw: string }[] = [];

vi.mock('cloudflare:email', () => ({
  EmailMessage: class {
    constructor(
      public readonly from: string,
      public readonly to: string,
      public readonly raw: string
    ) {
      sentMessages.push({ from, to, raw });
    }
  }
}));

import worker from './index';

function makeEnv(overrides: Record<string, unknown> = {}) {
  return {
    ALLOWED_ORIGIN: 'https://angularidades.com',
    TURNSTILE_HOSTNAMES: 'angularidades.com',
    DESTINATION_EMAIL: 'dest@angularidades.com',
    TURNSTILE_SECRET: 'secret-key',
    CONTACT_MAIL: {
      send: vi.fn().mockResolvedValue(undefined)
    },
    ...overrides
  };
}

function makeRequest(body: unknown, origin = 'https://angularidades.com', method = 'POST') {
  return new Request('https://angularidades.com/api/contact', {
    method,
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '203.0.113.10'
    },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
}

describe('contact worker', () => {
  beforeEach(() => {
    sentMessages.length = 0;
    vi.restoreAllMocks();
  });

  it('responds 204 to OPTIONS preflight with CORS headers', async () => {
    const req = new Request('https://angularidades.com/api/contact', { method: 'OPTIONS' });
    const res = await worker.fetch(req, makeEnv());
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://angularidades.com');
  });

  it('rejects non-POST or disallowed Origin with 403', async () => {
    const env = makeEnv();
    const wrongOrigin = await worker.fetch(makeRequest({}, 'https://evil.example'), env);
    expect(wrongOrigin.status).toBe(403);

    const getReq = new Request('https://angularidades.com/api/contact', {
      method: 'GET',
      headers: { Origin: 'https://angularidades.com' }
    });
    const wrongMethod = await worker.fetch(getReq, env);
    expect(wrongMethod.status).toBe(403);
  });

  it('rejects payloads over 16KB with 413 and invalid JSON with 400', async () => {
    const env = makeEnv();
    const large = await worker.fetch(makeRequest('x'.repeat(17 * 1024)), env);
    expect(large.status).toBe(413);

    const badJson = await worker.fetch(makeRequest('{bad-json'), env);
    expect(badJson.status).toBe(400);
  });

  it('returns 200 silently for honeypot submissions without sending email', async () => {
    const env = makeEnv();
    const res = await worker.fetch(
      makeRequest({ website: 'https://spam.example', topic: 'general' }),
      env
    );
    expect(res.status).toBe(200);
    expect(env.CONTACT_MAIL.send).not.toHaveBeenCalled();
  });

  it('fails closed when DESTINATION_EMAIL or TURNSTILE_SECRET is missing', async () => {
    const payload = {
      topic: 'general',
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Hola',
      'cf-turnstile-response': 'tok'
    };

    const noDest = await worker.fetch(makeRequest(payload), makeEnv({ DESTINATION_EMAIL: '' }));
    expect(noDest.status).toBe(500);

    const noSecret = await worker.fetch(makeRequest(payload), makeEnv({ TURNSTILE_SECRET: '' }));
    expect(noSecret.status).toBe(500);
  });

  it('handles Turnstile unavailable (503) and action/hostname mismatch (403)', async () => {
    const payload = {
      topic: 'sponsorship',
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Hola',
      'cf-turnstile-response': 'tok'
    };

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const down = await worker.fetch(makeRequest(payload), makeEnv());
    expect(down.status).toBe(503);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          action: 'general',
          hostname: 'angularidades.com'
        })
      })
    );
    const wrongAction = await worker.fetch(makeRequest(payload), makeEnv());
    expect(wrongAction.status).toBe(403);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          action: 'sponsorship',
          hostname: 'other.example'
        })
      })
    );
    const wrongHost = await worker.fetch(makeRequest(payload), makeEnv());
    expect(wrongHost.status).toBe(403);
  });

  it('sanitizes CRLF headers and sends email on valid submission', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          action: 'general',
          hostname: 'angularidades.com'
        })
      })
    );

    const env = makeEnv();
    const res = await worker.fetch(
      makeRequest({
        topic: 'general',
        subject: 'Consulta\r\nBcc: evil@example.com',
        name: 'Ada\nLovelace',
        email: 'ada@example.com',
        message: 'Mensaje de prueba',
        'cf-turnstile-response': 'valid-token'
      }),
      env
    );

    expect(res.status).toBe(200);
    expect(env.CONTACT_MAIL.send).toHaveBeenCalledTimes(1);
    expect(sentMessages).toHaveLength(1);
    const subjectLine = sentMessages[0].raw.split('\r\n').find((l) => l.startsWith('Subject:'));
    expect(subjectLine).toBeDefined();
    expect(subjectLine).not.toMatch(/[\r\n]/);
    expect(subjectLine).toContain('Consulta Bcc: evil@example.com - Ada Lovelace');
  });

  it('returns 502 when CONTACT_MAIL.send throws', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          action: 'general',
          hostname: 'angularidades.com'
        })
      })
    );

    const env = makeEnv({
      CONTACT_MAIL: {
        send: vi.fn().mockRejectedValue(new Error('smtp fail'))
      }
    });
    const res = await worker.fetch(
      makeRequest({
        topic: 'general',
        name: 'Ada',
        email: 'ada@example.com',
        message: 'Hola',
        'cf-turnstile-response': 'valid-token'
      }),
      env
    );
    expect(res.status).toBe(502);
  });
});
