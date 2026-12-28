import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const EPISODES_YAML = path.resolve(process.cwd(), 'src/content/episodes.yaml');

const errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

const notFoundPath = path.join(DIST_DIR, '404.html');
assert(fs.existsSync(notFoundPath), 'Missing dist/404.html');
if (fs.existsSync(notFoundPath)) {
  const html404 = fs.readFileSync(notFoundPath, 'utf8');
  assert(
    html404.includes('Página no encontrada'),
    'dist/404.html must render the Spanish 404 heading'
  );
  assert(
    html404.includes('name="robots" content="noindex, nofollow"'),
    'dist/404.html must contain robots noindex, nofollow meta tag'
  );
  assert(!html404.includes('rel="canonical"'), 'dist/404.html must not emit a canonical link tag');
}

for (const staticRoute of ['index.html', 'acerca/index.html', 'patrocinio/index.html']) {
  assert(
    fs.existsSync(path.join(DIST_DIR, staticRoute)),
    `Missing prerendered static route: dist/${staticRoute}`
  );
}

const episodesRaw = fs.readFileSync(EPISODES_YAML, 'utf8');
const parsed = parseYaml(episodesRaw);
const slugs = (parsed?.episodes ?? []).map((ep) => String(ep.slug)).filter(Boolean);
assert(slugs.length > 0, 'No episode slugs found in src/content/episodes.yaml');

for (const slug of slugs) {
  assert(
    fs.existsSync(path.join(DIST_DIR, 'episodios', slug, 'index.html')),
    `Missing prerendered episode route: dist/episodios/${slug}/index.html`
  );
}

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'Missing dist/sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  assert(!sitemap.includes('/404'), 'dist/sitemap.xml must not include /404');
  for (const slug of slugs) {
    assert(
      sitemap.includes(`<loc>https://angularidades.com/episodios/${slug}</loc>`),
      `dist/sitemap.xml missing episode URL for slug ${slug}`
    );
  }
}

const feedPath = path.join(DIST_DIR, 'feed.xml');
assert(fs.existsSync(feedPath), 'Missing dist/feed.xml');
if (fs.existsSync(feedPath)) {
  const feed = fs.readFileSync(feedPath, 'utf8');
  assert(feed.includes('<rss version="2.0"'), 'dist/feed.xml must be valid RSS 2.0');
}

if (errors.length > 0) {
  console.error(`Route verification failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Route verification passed (${slugs.length} episodes, static routes, 404.html, sitemap.xml, feed.xml).`
);
