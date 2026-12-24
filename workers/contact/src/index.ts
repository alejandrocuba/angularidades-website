import { EmailMessage } from 'cloudflare:email';

interface Env {
  ALLOWED_ORIGIN: string;
  TURNSTILE_HOSTNAMES: string;
  CONTACT_MAIL: SendEmail;
  DESTINATION_EMAIL: string;
  TURNSTILE_SECRET?: string;
}

const TOPIC_LABELS = {
  sponsorship: 'patrocinios@angularidades.com',
  general: 'hola@angularidades.com'
} as const;

type Topic = keyof typeof TOPIC_LABELS;

const FROM_ADDRESS = 'noreply@angularidades.com';

function corsHeaders(allowedOrigin: string): HeadersInit {
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin'
  };
}

function buildRawEmail(
  from: string,
  to: string,
  replyTo: string,
  subject: string,
  body: string
): string {
  const safeSubject = subject.replace(/[\r\n]+/g, ' ').slice(0, 140);
  const safeReply = replyTo.replace(/[\r\n]+/g, '');
  return [
    `From: Angularidades Web <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${safeReply}>`,
    `Subject: ${safeSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    body
  ].join('\r\n');
}

async function verifyTurnstile(
  token: string,
  secret: string,
  expectedAction: Topic,
  allowedHostnames: Set<string>,
  remoteIp: string
): Promise<boolean> {
  if (!token) return false;
  const params = new URLSearchParams({ secret, response: token });
  if (remoteIp) params.set('remoteip', remoteIp);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: AbortSignal.timeout(10_000),
    body: params
  });
  if (!response.ok) return false;

  const result = (await response.json()) as {
    success?: boolean;
    action?: string;
    hostname?: string;
  };
  if (!result.success) return false;
  if (result.action && result.action !== expectedAction) return false;
  if (allowedHostnames.size > 0 && result.hostname && !allowedHostnames.has(result.hostname)) {
    return false;
  }
  return true;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const headers = corsHeaders(env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST' || origin !== env.ALLOWED_ORIGIN) {
      return Response.json({ error: 'Forbidden' }, { status: 403, headers });
    }

    const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data) {
      return Response.json({ error: 'Invalid JSON' }, { status: 400, headers });
    }

    if (typeof data.website === 'string' && data.website.trim().length > 0) {
      return Response.json({ ok: true }, { status: 200, headers });
    }

    const topic = data.topic as Topic;
    const topicLabel = TOPIC_LABELS[topic];
    const recipient = env.DESTINATION_EMAIL?.trim();
    const name = String(data.name ?? '').trim();
    const email = String(data.email ?? '').trim();
    const subject = String(data.subject ?? 'Contact').trim();
    const message = String(data.message ?? '').trim();

    if (!topicLabel || !name || !email.includes('@') || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400, headers });
    }
    if (!recipient) {
      return Response.json({ error: 'Destination email not configured' }, { status: 500, headers });
    }
    if (name.length > 120 || email.length > 254 || message.length > 4000) {
      return Response.json({ error: 'Payload too large' }, { status: 400, headers });
    }

    if (env.TURNSTILE_SECRET) {
      const token = String(data['cf-turnstile-response'] ?? '');
      const allowedHostnames = new Set(
        env.TURNSTILE_HOSTNAMES.split(',')
          .map((h) => h.trim())
          .filter(Boolean)
      );
      const clientIp = request.headers.get('CF-Connecting-IP') ?? '';
      const valid = await verifyTurnstile(
        token,
        env.TURNSTILE_SECRET,
        topic,
        allowedHostnames,
        clientIp
      );
      if (!valid) {
        return Response.json({ error: 'Turnstile verification failed' }, { status: 403, headers });
      }
    }

    const raw = buildRawEmail(
      FROM_ADDRESS,
      recipient,
      email,
      `[Angularidades · ${topic === 'sponsorship' ? 'Patrocinio' : 'Contacto'}] ${subject} - ${name}`,
      `Para: ${topicLabel}\nNombre: ${name}\nCorreo: ${email}\nTema: ${topic}\n\n${message}`
    );

    try {
      await env.CONTACT_MAIL.send(new EmailMessage(FROM_ADDRESS, recipient, raw));
    } catch {
      return Response.json({ error: 'Email send failed' }, { status: 502, headers });
    }
    return Response.json({ ok: true }, { status: 200, headers });
  }
};
