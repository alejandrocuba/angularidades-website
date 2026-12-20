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

export default defineConfig(({ mode }) => ({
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
    ...(mode !== 'test' ? [nitro()] : []),
    analog({
      prerender: {
        routes: async () => {
          const slugs = readEpisodeSlugs();
          return [
            { route: '/', sitemap: { priority: '0.8' } },
            { route: '/es', sitemap: { priority: '1.0' } },
            { route: '/en', sitemap: { priority: '1.0' } },
            { route: '/es/cli', sitemap: { priority: '0.8' } },
            { route: '/en/cli', sitemap: { priority: '0.8' } },
            { route: '/es/patrocinio', sitemap: { priority: '0.8' } },
            { route: '/en/sponsorship', sitemap: { priority: '0.8' } },
            { route: '/es/acerca', sitemap: { priority: '0.8' } },
            { route: '/en/about', sitemap: { priority: '0.8' } },
            ...slugs.map((slug) => ({
              route: `/es/episodios/${slug}`,
              sitemap: { priority: '0.7' }
            })),
            ...slugs.map((slug) => ({
              route: `/en/episodes/${slug}`,
              sitemap: { priority: '0.7' }
            }))
          ];
        },
        sitemap: {
          host: 'https://angularidades.com'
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
    reporters: ['default']
  }
}));
