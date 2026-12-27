import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './seo-head';

describe('seo-head', () => {
  it('escapes closing script sequences in serialized JSON-LD', () => {
    const serialized = serializeJsonLd({ description: 'Safe </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });
});
