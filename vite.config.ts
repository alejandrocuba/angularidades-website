/// <reference types="vitest" />

import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import analog from '@analogjs/platform';
import angular from '@analogjs/vite-plugin-angular';
import nitro from '@analogjs/vite-plugin-nitro';
import tailwindcss from '@tailwindcss/vite';
import { parse as parseYaml } from 'yaml';

interface EpisodeYamlRecord {
  slug: string;
}

function readEpisodeSlugs(): string[] {
  const yamlPath = path.resolve(process.cwd(), 'src/content/episodes.yaml');
  if (!fs.existsSync(yamlPath)) {
    return [];
  }
  const raw = fs.readFileSync(yamlPath, 'utf8');
  const parsed = parseYaml(raw) as { episodes?: EpisodeYamlRecord[] } | null;
  if (!parsed?.episodes || !Array.isArray(parsed.episodes)) {
    return [];
  }
  return parsed.episodes.map((ep) => String(ep.slug)).filter(Boolean);
}

function episodesYamlPlugin(): Plugin {
  return {
    name: 'vite-plugin-episodes-yaml',
    transform(code, id) {
      const cleanId = id.split('?')[0];
      if (cleanId.endsWith('.yaml') || cleanId.endsWith('.yml')) {
        const data = parseYaml(code);
        return {
          code: `export default ${JSON.stringify(data)};`,
          map: null
        };
      }
      return null;
    }
  };
}

function cloudflareEmailTestPlugin(): Plugin {
  return {
    name: 'vite-plugin-cloudflare-email-test',
    resolveId(id) {
      if (id === 'cloudflare:email') return '\0cloudflare:email';
      return null;
    },
    load(id) {
      if (id === '\0cloudflare:email') {
        return 'export class EmailMessage { constructor(from, to, raw) { this.from = from; this.to = to; this.raw = raw; } }';
      }
      return null;
    }
  };
}

export default defineConfig(({ mode }) => ({
  define: {
    __BUILD_YEAR__: new Date().getUTCFullYear()
  },
  build: {
    target: ['es2020'],
    sourcemap: false
  },
  resolve: {
    mainFields: ['module']
  },
  plugins: [
    tailwindcss(),
    episodesYamlPlugin(),
    ...(mode === 'test' ? [cloudflareEmailTestPlugin()] : [nitro()]),
    analog({
      prerender: {
        routes: async () => {
          const slugs = readEpisodeSlugs();
          return [
            '/',
            '/patrocinio',
            '/acerca',
            '/404',
            ...slugs.map((slug) => `/episodios/${slug}`)
          ];
        }
      },
      static: true
    }),
    angular()
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
    reporters: ['default']
  }
}));
