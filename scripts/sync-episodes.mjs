#!/usr/bin/env node

import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { LOCATION_CATALOG } from './location-catalog.mjs';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src/content/episodes.yaml');
const CHANNEL_VIDEOS_URL = 'https://www.youtube.com/playlist?list=UUt-RapUjjh1cfbZJRrUgtEA';

function resolveYtDlp() {
  const candidates = ['/opt/homebrew/bin/yt-dlp', 'yt-dlp'];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' });
      return bin;
    } catch {
      // Try next candidate
    }
  }
  throw new Error('yt-dlp executable not found. Install yt-dlp to sync YouTube episodes.');
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function parseEpisodeNumber(title) {
  const hashMatch = title.match(/#(\d+)/);
  if (hashMatch) return Number.parseInt(hashMatch[1], 10);
  const wordMatch = title.match(/(?:episodio|episode|ep\.?)\s*(\d+)/i);
  if (wordMatch) return Number.parseInt(wordMatch[1], 10);
  return null;
}

export function formatUploadDate(rawDate, timestamp) {
  if (rawDate && /^\d{8}$/.test(rawDate)) {
    return `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
  }
  if (typeof timestamp === 'number' && timestamp > 0) {
    return new Date(timestamp * 1000).toISOString().slice(0, 10);
  }
  return '';
}

export function extractGuestsFromTitle(title) {
  const match = title.match(/(?:\bcon\b|\bwith\b)\s+([^|#-]+)$/i);
  if (!match) return [];
  return match[1]
    .split(/,|&|\by\b|\band\b/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 1 && part.length < 60);
}

export function detectLocationsFromDescription(description) {
  if (!description) return [];
  const normalized = normalizeText(description);
  const matched = [];
  const matchedCountries = new Set();

  for (const entry of LOCATION_CATALOG) {
    if (entry.isCountryFallback && matchedCountries.has(entry.country)) {
      continue;
    }
    const found = entry.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(normalized);
    });
    if (found) {
      matchedCountries.add(entry.country);
      matched.push({
        country: entry.country,
        city: entry.city,
        lat: entry.lat,
        lng: entry.lng
      });
    }
  }
  return matched;
}

export function serializeEpisodesYaml(episodes) {
  const header = [
    '# Angularidades Podcast Episode Catalog',
    '# Auto-synced from YouTube via `pnpm run sync:episodes`.',
    '# Manual edits to `recordedAt`, `guests`, `locations`, and `spotifyUrl` are preserved.',
    '# Existing episodes missing from the YouTube playlist are retained instead of dropped.',
    ''
  ].join('\n');

  const yamlBody = stringifyYaml({ episodes }, { lineWidth: 100, aliasDuplicateObjects: false });
  return `${header}${yamlBody}`;
}

function loadExistingEpisodes() {
  if (!fs.existsSync(OUTPUT_PATH)) return new Map();
  const raw = fs.readFileSync(OUTPUT_PATH, 'utf8');
  const parsed = parseYaml(raw);
  const map = new Map();
  for (const ep of parsed?.episodes ?? []) {
    if (ep?.videoId) map.set(ep.videoId, ep);
  }
  return map;
}

function fetchFlatPlaylist(ytDlpBin) {
  console.log(`Fetching YouTube flat playlist from ${CHANNEL_VIDEOS_URL}...`);
  const stdout = execFileSync(
    ytDlpBin,
    [
      '--flat-playlist',
      '--ignore-errors',
      '--dump-json',
      '--no-warnings',
      '--extractor-args',
      'youtube:lang=es',
      CHANNEL_VIDEOS_URL
    ],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }
  );

  return stdout
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

async function fetchVideoDetail(ytDlpBin, videoId) {
  try {
    const { stdout } = await execFileAsync(
      ytDlpBin,
      [
        '--skip-download',
        '--dump-json',
        '--no-warnings',
        '--extractor-args',
        'youtube:lang=es',
        `https://www.youtube.com/watch?v=${videoId}`
      ],
      { maxBuffer: 8 * 1024 * 1024 }
    );
    return JSON.parse(stdout);
  } catch {
    return null;
  }
}

async function mapWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker()));
  return results;
}

async function main() {
  const ytDlpBin = resolveYtDlp();
  const existingByVideoId = loadExistingEpisodes();
  const flatEntries = fetchFlatPlaylist(ytDlpBin);

  const candidates = [];
  const seenNumbers = new Set();

  for (const item of flatEntries) {
    const title = String(item.title ?? '').trim();
    const videoId = String(item.id ?? '').trim();
    if (!title || !videoId) continue;

    const epNumber = parseEpisodeNumber(title);
    if (epNumber === null || seenNumbers.has(epNumber)) continue;
    seenNumbers.add(epNumber);
    candidates.push({ item, title, videoId, epNumber });
  }

  console.log(`Found ${candidates.length} numbered episodes. Fetching missing details...`);

  const episodes = await mapWithConcurrency(
    candidates,
    8,
    async ({ item, title, videoId, epNumber }) => {
      const existing = existingByVideoId.get(videoId) ?? {};
      const needsFetch = !existing.description || !existing.publishedAt;
      const detail = needsFetch ? await fetchVideoDetail(ytDlpBin, videoId) : null;

      const slug = String(epNumber).padStart(2, '0');
      const description = String(detail?.description ?? existing.description ?? '').trim();
      const publishedAt =
        formatUploadDate(detail?.upload_date, detail?.timestamp) || existing.publishedAt || '';
      const durationSeconds =
        typeof (detail?.duration ?? item.duration) === 'number'
          ? Math.round(detail?.duration ?? item.duration)
          : existing.durationSeconds;

      const creatorsGuests = Array.isArray(item.creators)
        ? item.creators.filter((c) => c && c.toLowerCase() !== 'angularidades')
        : [];

      const guests =
        Array.isArray(existing.guests) && existing.guests.length > 0
          ? existing.guests
          : creatorsGuests.length > 0
            ? creatorsGuests
            : extractGuestsFromTitle(title);

      const locations =
        Array.isArray(existing.locations) && existing.locations.length > 0
          ? existing.locations
          : detectLocationsFromDescription(description);

      return {
        number: epNumber,
        slug,
        videoId,
        title,
        ...(existing.recordedAt ? { recordedAt: existing.recordedAt } : {}),
        publishedAt,
        ...(durationSeconds ? { durationSeconds } : {}),
        youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
        spotifyUrl: existing.spotifyUrl ?? '',
        guests,
        locations,
        description
      };
    }
  );

  const syncedVideoIds = new Set(episodes.map((ep) => ep.videoId));
  const syncedNumbers = new Set(episodes.map((ep) => ep.number));
  let retainedCount = 0;

  for (const [videoId, existing] of existingByVideoId) {
    if (syncedVideoIds.has(videoId)) continue;
    if (typeof existing.number === 'number' && syncedNumbers.has(existing.number)) continue;
    episodes.push(existing);
    retainedCount++;
  }

  episodes.sort((a, b) => b.number - a.number);

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, serializeEpisodesYaml(episodes), 'utf8');
  console.log(
    `Synced ${episodes.length} episodes (${retainedCount} retained from existing catalog) to src/content/episodes.yaml.`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  void main();
}
