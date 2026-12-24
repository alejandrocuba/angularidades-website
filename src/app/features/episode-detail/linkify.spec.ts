import { describe, expect, it } from 'vitest';
import { parseNoteBlocks, parseNoteSegments } from './linkify';

describe('parseNoteSegments', () => {
  it('converts https URLs with word-joiners and trailing punctuation into safe links', () => {
    const segments = parseNoteSegments(
      'Read more at \u2060https://medium.com/angularidades/test-post\u2060.'
    );
    expect(segments).toEqual([
      { kind: 'text', value: 'Read more at ' },
      { kind: 'link', href: 'https://medium.com/angularidades/test-post', label: 'medium.com' },
      { kind: 'text', value: '.' }
    ]);
  });

  it('never linkifies javascript:, data:, or raw HTML tags', () => {
    const payload = 'Try javascript:alert(1) or <script>alert(1)</script> safely.';
    const segments = parseNoteSegments(payload);
    expect(segments).toEqual([{ kind: 'text', value: payload }]);
  });

  it('strips www. prefix from display labels', () => {
    const segments = parseNoteSegments('Profile: https://www.linkedin.com/in/example');
    expect(segments).toEqual([
      { kind: 'text', value: 'Profile: ' },
      { kind: 'link', href: 'https://www.linkedin.com/in/example', label: 'linkedin.com' }
    ]);
  });
  it('converts hh:mm:ss and mm:ss timestamps into seekable tokens', () => {
    const segments = parseNoteSegments('00:10:45 Repeaters\n12:34 Summary');
    expect(segments).toEqual([
      { kind: 'timestamp', label: '00:10:45', seconds: 645 },
      { kind: 'text', value: ' Repeaters\n' },
      { kind: 'timestamp', label: '12:34', seconds: 754 },
      { kind: 'text', value: ' Summary' }
    ]);
  });
});

describe('parseNoteBlocks', () => {
  it('converts ## headings into heading blocks and preserves paragraphs with safe links', () => {
    const blocks = parseNoteBlocks(
      'Intro text.\n\n## Temas que abordamos:\n00:00 Intro\n\n## Links\nSee https://medium.com/a'
    );
    expect(blocks).toEqual([
      { kind: 'paragraph', segments: [{ kind: 'text', value: 'Intro text.' }] },
      { kind: 'heading', text: 'Temas que abordamos:' },
      {
        kind: 'paragraph',
        segments: [
          { kind: 'timestamp', label: '00:00', seconds: 0 },
          { kind: 'text', value: ' Intro' }
        ]
      },
      { kind: 'heading', text: 'Links' },
      {
        kind: 'paragraph',
        segments: [
          { kind: 'text', value: 'See ' },
          { kind: 'link', href: 'https://medium.com/a', label: 'medium.com' }
        ]
      }
    ]);
  });
});
