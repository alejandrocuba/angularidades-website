#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const EPISODES_PATH = path.join(ROOT_DIR, 'src/content/episodes.yaml');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITE_ORIGIN = 'https://angularidades.com';

const STATIC_PAIRS = [
  { es: '/', en: '/en', priority: '1.0', changefreq: 'weekly' },
  { es: '/sponsorship', en: '/en/sponsorship', priority: '0.8', changefreq: 'monthly' },
  { es: '/about', en: '/en/about', priority: '0.8', changefreq: 'monthly' }
];

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function formatIsoDate(raw) {
  const str = String(raw ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().slice(0, 10)
    : parsed.toISOString().slice(0, 10);
}

function formatRfc822Date(raw) {
  const iso = formatIsoDate(raw);
  return new Date(`${iso}T12:00:00Z`).toUTCString();
}

function cleanEpisodeTitle(raw) {
  return String(raw ?? '')
    .replace(/\s+[–—-]\s+(?:Angularidades|Episodio|Episode)\s*#?\d+\s*$/i, '')
    .trim();
}

function formatDuration(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return '';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function loadEpisodes() {
  if (!fs.existsSync(EPISODES_PATH)) return [];
  const raw = fs.readFileSync(EPISODES_PATH, 'utf8');
  const parsed = parseYaml(raw);
  const list = Array.isArray(parsed?.episodes) ? parsed.episodes : [];
  return [...list].sort((a, b) => Number(b.number ?? 0) - Number(a.number ?? 0));
}

function buildSitemapXml(episodes, latestDate) {
  const entries = [];

  const pushPair = (esPath, enPath, lastmod, priority, changefreq) => {
    const esUrl = `${SITE_ORIGIN}${esPath}`;
    const enUrl = `${SITE_ORIGIN}${enPath}`;
    const alternates = [
      `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(esUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(esUrl)}" />`
    ].join('\n');

    for (const loc of [esUrl, enUrl]) {
      entries.push(
        [
          '  <url>',
          `    <loc>${escapeXml(loc)}</loc>`,
          `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
          `    <changefreq>${changefreq}</changefreq>`,
          `    <priority>${priority}</priority>`,
          alternates,
          '  </url>'
        ].join('\n')
      );
    }
  };

  for (const pair of STATIC_PAIRS) {
    pushPair(pair.es, pair.en, latestDate, pair.priority, pair.changefreq);
  }

  for (const ep of episodes) {
    const slug = String(ep.slug ?? ep.number ?? '').trim();
    if (!slug) continue;
    const lastmod = formatIsoDate(ep.publishedAt || latestDate);
    pushPair(`/episodes/${slug}`, `/en/episodes/${slug}`, lastmod, '0.7', 'monthly');
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n');
}

function buildFeedXml(episodes, latestDate) {
  const items = episodes.map((ep) => {
    const slug = String(ep.slug ?? ep.number ?? '').trim();
    const link = `${SITE_ORIGIN}/episodes/${slug}`;
    const title = `#${slug} · ${cleanEpisodeTitle(ep.title)}`;
    const duration = formatDuration(ep.durationSeconds);
    const description = ep.description || ep.title || '';

    return [
      '    <item>',
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${escapeXml(formatRfc822Date(ep.publishedAt || latestDate))}</pubDate>`,
      `      <description>${escapeXml(description)}</description>`,
      ...(duration ? [`      <itunes:duration>${escapeXml(duration)}</itunes:duration>`] : []),
      '    </item>'
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">',
    '  <channel>',
    '    <title>Angularidades</title>',
    `    <link>${SITE_ORIGIN}/</link>`,
    `    <atom:link href="${SITE_ORIGIN}/feed.xml" rel="self" type="application/rss+xml" />`,
    '    <description>Conversaciones alrededor de Angular en español. Episodios, invitados y comunidad global.</description>',
    '    <language>es</language>',
    '    <itunes:author>Alejandro Cuba Ruiz</itunes:author>',
    `    <itunes:image href="${SITE_ORIGIN}/assets/brand/og-cover.jpg" />`,
    `    <lastBuildDate>${escapeXml(formatRfc822Date(latestDate))}</lastBuildDate>`,
    ...items,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n');
}

function buildLlmsTxt(episodes) {
  const latest = episodes.slice(0, 15).map((ep) => {
    const slug = String(ep.slug ?? ep.number ?? '').trim();
    const date = formatIsoDate(ep.publishedAt);
    return `- [#${slug} · ${cleanEpisodeTitle(ep.title)}](${SITE_ORIGIN}/episodes/${slug}) (${date})`;
  });

  return [
    '# Angularidades Podcast',
    '',
    '> Conversations around Angular and its web ecosystem in Spanish, hosted by Alejandro Cuba Ruiz.',
    '',
    `Catalog: ${episodes.length} episodes. Full machine-readable catalog: ${SITE_ORIGIN}/llms-full.txt`,
    '',
    '## Core Pages',
    `- [Episode Archive (ES)](${SITE_ORIGIN}/): Full episode archive, search, and interactive community globe.`,
    `- [Episode Archive (EN)](${SITE_ORIGIN}/en): English interface for the Angularidades episode catalog.`,
    `- [Acerca de (ES)](${SITE_ORIGIN}/about): Podcast origin, production tools, angularidades-cli, and host bio.`,
    `- [Patrocinio (ES)](${SITE_ORIGIN}/sponsorship): Sponsorship opportunities for the Angular community.`,
    `- [Sponsorship (EN)](${SITE_ORIGIN}/en/sponsorship): English sponsorship overview.`,
    `- [About (EN)](${SITE_ORIGIN}/en/about): English about page.`,
    '',
    '## Feeds & Syndication',
    `- [RSS 2.0 Feed](${SITE_ORIGIN}/feed.xml)`,
    `- [XML Sitemap](${SITE_ORIGIN}/sitemap.xml)`,
    `- [Full LLM Catalog](${SITE_ORIGIN}/llms-full.txt)`,
    '',
    '## Listen & Open Source',
    '- [YouTube (@angularidades)](https://www.youtube.com/@angularidades)',
    '- [Spotify](https://open.spotify.com/show/7FwUhfnOuntP3sbOvabYDi)',
    '- [Apple Podcasts](https://podcasts.apple.com/us/podcast/angularidades/id1702444448)',
    '- [angularidades-cli on GitHub](https://github.com/alejandrocuba/angularidades-cli)',
    '- [Host GitHub (Alejandro Cuba Ruiz)](https://github.com/alejandrocuba)',
    '',
    '## Latest Episodes',
    ...latest,
    ''
  ].join('\n');
}

function buildLlmsFullTxt(episodes) {
  const sections = episodes.map((ep) => {
    const slug = String(ep.slug ?? ep.number ?? '').trim();
    const date = formatIsoDate(ep.publishedAt);
    const duration = formatDuration(ep.durationSeconds);
    const guests = Array.isArray(ep.guests) && ep.guests.length > 0 ? ep.guests.join(', ') : 'N/A';
    const locations =
      Array.isArray(ep.locations) && ep.locations.length > 0
        ? ep.locations
            .map((loc) => (loc.city ? `${loc.city}, ${loc.country}` : loc.country))
            .join('; ')
        : 'N/A';

    return [
      `### #${slug} · ${cleanEpisodeTitle(ep.title)}`,
      `- Published: ${date}`,
      ...(duration ? [`- Duration: ${duration}`] : []),
      `- Guests: ${guests}`,
      `- Locations: ${locations}`,
      `- ES URL: ${SITE_ORIGIN}/episodes/${slug}`,
      `- EN URL: ${SITE_ORIGIN}/en/episodes/${slug}`,
      `- YouTube: ${ep.youtubeUrl}`,
      '',
      String(ep.description ?? '').trim(),
      ''
    ].join('\n');
  });

  return [
    '# Angularidades Podcast: Full Catalog',
    '',
    '> Bilingual (ES/EN) catalog of every Angularidades episode, host metadata, CLI tooling, and sponsorship overview.',
    '',
    '## Show & Host',
    '- Host: Alejandro Cuba Ruiz (https://github.com/alejandrocuba, https://linkedin.com/in/alejandrocuba)',
    '- YouTube: https://www.youtube.com/@angularidades',
    '- Spotify: https://open.spotify.com/show/7FwUhfnOuntP3sbOvabYDi',
    '- Apple Podcasts: https://podcasts.apple.com/us/podcast/angularidades/id1702444448',
    '- CLI Repository: https://github.com/alejandrocuba/angularidades-cli',
    `- Sponsorship: ${SITE_ORIGIN}/en/sponsorship`,
    '',
    `## All Episodes (${episodes.length})`,
    '',
    ...sections
  ].join('\n');
}

function buildRedirectHtml(targetPath) {
  const safeTarget = escapeXml(targetPath);
  const fullUrl = `${SITE_ORIGIN}${targetPath}`;
  return [
    '<!doctype html>',
    '<html lang="es">',
    '  <head>',
    '    <meta charset="utf-8" />',
    `    <meta http-equiv="refresh" content="0; url=${safeTarget}" />`,
    `    <link rel="canonical" href="${escapeXml(fullUrl)}" />`,
    '    <title>Redirigiendo...</title>',
    `    <script>location.replace(${JSON.stringify(targetPath)});</script>`,
    '  </head>',
    '  <body>',
    `    <p>Redirigiendo a <a href="${safeTarget}">${safeTarget}</a>.</p>`,
    '  </body>',
    '</html>',
    ''
  ].join('\n');
}

function emitLegacyRedirects(episodes) {
  const redirects = [
    ['acerca', '/about'],
    ['patrocinio', '/sponsorship']
  ];
  for (const ep of episodes) {
    const slug = String(ep.slug ?? ep.number ?? '').trim();
    if (slug) {
      redirects.push([`episodios/${slug}`, `/episodes/${slug}`]);
    }
  }
  for (const [legacyDir, targetPath] of redirects) {
    const outDir = path.join(DIST_DIR, legacyDir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), buildRedirectHtml(targetPath), 'utf8');
  }
  return redirects.length;
}

function main() {
  const episodes = loadEpisodes();
  const latestDate = formatIsoDate(episodes[0]?.publishedAt);

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(DIST_DIR, 'sitemap.xml'),
    buildSitemapXml(episodes, latestDate),
    'utf8'
  );
  fs.writeFileSync(path.join(DIST_DIR, 'feed.xml'), buildFeedXml(episodes, latestDate), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), buildLlmsTxt(episodes), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), buildLlmsFullTxt(episodes), 'utf8');
  const redirectCount = emitLegacyRedirects(episodes);

  console.log(
    `Generated syndication artifacts in dist/ (${episodes.length} episodes, ${redirectCount} legacy redirects): sitemap.xml, feed.xml, llms.txt, llms-full.txt.`
  );
}

main();
