export type NoteSegment =
  | { kind: 'text'; value: string }
  | { kind: 'link'; href: string; label: string }
  | { kind: 'timestamp'; label: string; seconds: number };

export type NoteBlock =
  { kind: 'heading'; text: string } | { kind: 'paragraph'; segments: NoteSegment[] };

const TOKEN_PATTERN = /(https:\/\/[^\s\u2060<>]+)|(\b\d{1,2}:\d{2}(?::\d{2})?\b)/g;
const TRAILING_PUNCTUATION = /[.,;:!?)]+$/;
const SECTION_HEADING_PATTERN =
  /^(?:##\s+(.+)|(Temas que abordamos|Enlaces|Puntos clave|Conecta con (?:el|la|los|las|nuestro|nuestra)[^:]+):)$/;

function parseTimestampSeconds(label: string): number {
  const parts = label.split(':').map((part) => Number.parseInt(part, 10));
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return parts[0] * 60 + parts[1];
}

/**
 * Splits plain-text episode notes into typed text/link/timestamp segments without
 * using innerHTML or bypassing Angular sanitization. Only valid `https://` URLs
 * become links; timestamps become seekable button tokens.
 */
export function parseNoteSegments(raw: string): NoteSegment[] {
  const input = String(raw ?? '').replaceAll('\u2060', '');
  if (!input) return [];

  const segments: NoteSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(TOKEN_PATTERN)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ kind: 'text', value: input.slice(lastIndex, start) });
    }

    if (match[1]) {
      const rawUrl = match[1];
      const cleaned = rawUrl.replace(TRAILING_PUNCTUATION, '');
      const trailing = rawUrl.slice(cleaned.length);

      let parsed: URL | null = null;
      try {
        const candidate = new URL(cleaned);
        if (candidate.protocol === 'https:') {
          parsed = candidate;
        }
      } catch {
        parsed = null;
      }

      if (parsed) {
        segments.push({
          kind: 'link',
          href: parsed.href,
          label: parsed.hostname.replace(/^www\./, '')
        });
      } else {
        segments.push({ kind: 'text', value: cleaned });
      }

      if (trailing) {
        segments.push({ kind: 'text', value: trailing });
      }
      lastIndex = start + rawUrl.length;
    } else if (match[2]) {
      const label = match[2];
      segments.push({ kind: 'timestamp', label, seconds: parseTimestampSeconds(label) });
      lastIndex = start + label.length;
    }
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Parses episode notes into heading (`## ...` or known section headers -> h2)
 * and paragraph blocks, preserving safe https:// inline links and timestamps.
 */
export function parseNoteBlocks(raw: string): NoteBlock[] {
  const normalized = String(raw ?? '')
    .replaceAll('\u2060', '')
    .replaceAll('\r\n', '\n');
  if (!normalized.trim()) return [];

  const blocks: NoteBlock[] = [];
  const lines = normalized.split('\n');
  let buffer: string[] = [];

  const flushBuffer = (): void => {
    const text = buffer.join('\n').trim();
    if (text) {
      blocks.push({ kind: 'paragraph', segments: parseNoteSegments(text) });
    }
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const headingMatch = trimmed.match(SECTION_HEADING_PATTERN);
    if (headingMatch) {
      flushBuffer();
      blocks.push({ kind: 'heading', text: (headingMatch[1] ?? trimmed).trim() });
    } else if (trimmed === '') {
      flushBuffer();
    } else {
      buffer.push(line);
    }
  }
  flushBuffer();

  return blocks;
}
