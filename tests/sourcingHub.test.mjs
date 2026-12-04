import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SOURCING_HUB_VERSION,
  SOURCING_CATEGORIES,
  SIGNAL_TIERS,
  SOURCING_REGIONS,
  SOURCING_TRACK_TO_ENGINE_KEY,
  SOURCING_CHANNELS,
} from '../src/data/cropData.js';

import { TRACK_ORDER, BRIDGES, filterSourcingChannels } from '../src/utils/scoringEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonRaw = fs.readFileSync(path.join(__dirname, 'fixtures/sourcingChannels.json'), 'utf8');
const jsonChannels = JSON.parse(jsonRaw);

const REQUIRED_KEYS = [
  'id',
  'name',
  'category',
  'signalTier',
  'region',
  'bestForTracks',
  'gatekeeperTitle',
  'whyItWorks',
  'tacticalApproach',
  'cadence',
];

const VALID_TRACKS = Object.keys(SOURCING_TRACK_TO_ENGINE_KEY);

function countSentences(text) {
  // Strip dotted acronyms (e.g. D.O.O.R.S.) and common abbreviations ("e.g.", "Cal.", "St.", "vs.")
  const cleaned = text
    .replace(/(?:\b[A-Z]\.){2,}/g, 'ACRONYM')
    .replace(/\b(e\.g|i\.e|vs|St|Ave|Blvd|Dr|Cal|Gov|Bus|Prof|Civ|Lab|Mr|Ms)\./gi, '$1')
    .trim();
  const parts = cleaned.split(/[.!?]+(?:\s+|$)/).filter((s) => s.trim().length > 0);
  return parts.length;
}

test('JSON file and ES module export are byte-for-byte structurally identical', () => {
  assert.equal(SOURCING_HUB_VERSION, '1.0.0');
  assert.deepEqual(jsonChannels, SOURCING_CHANNELS);
});

test('Directory contains at least 22 deduplicated California channels across all 3 categories, 3 signal tiers, and 3 regions', () => {
  assert.ok(
    jsonChannels.length >= 22,
    `Expected >= 22 channels, got ${jsonChannels.length}`,
  );

  const ids = new Set();
  const names = new Set();
  for (const ch of jsonChannels) {
    assert.ok(!ids.has(ch.id), `Duplicate id: ${ch.id}`);
    assert.ok(!names.has(ch.name), `Duplicate name: ${ch.name}`);
    assert.match(ch.id, /^[a-z0-9-]+$/, `Invalid kebab-case id: ${ch.id}`);
    ids.add(ch.id);
    names.add(ch.name);
  }

  for (const cat of SOURCING_CATEGORIES) {
    const count = jsonChannels.filter((c) => c.category === cat).length;
    assert.ok(count >= 6, `Category "${cat}" should have >= 6 channels, got ${count}`);
  }

  for (const tier of Object.keys(SIGNAL_TIERS)) {
    const count = jsonChannels.filter((c) => c.signalTier === tier).length;
    assert.ok(count >= 2, `Signal tier "${tier}" should have >= 2 channels, got ${count}`);
  }

  for (const reg of SOURCING_REGIONS) {
    const count = jsonChannels.filter((c) => c.region === reg).length;
    assert.ok(count >= 2, `Region "${reg}" should have >= 2 channels, got ${count}`);
  }
});

test('Every channel has the exact 10 required fields and valid enum values', () => {
  for (const ch of jsonChannels) {
    assert.deepEqual(
      Object.keys(ch).sort(),
      [...REQUIRED_KEYS].sort(),
      `Field mismatch on ${ch.id}`,
    );

    assert.ok(SOURCING_CATEGORIES.includes(ch.category), `Invalid category on ${ch.id}: ${ch.category}`);
    assert.ok(Object.hasOwn(SIGNAL_TIERS, ch.signalTier), `Invalid signalTier on ${ch.id}: ${ch.signalTier}`);
    assert.ok(SOURCING_REGIONS.includes(ch.region), `Invalid region on ${ch.id}: ${ch.region}`);

    assert.ok(Array.isArray(ch.bestForTracks) && ch.bestForTracks.length >= 1, `Empty bestForTracks on ${ch.id}`);
    const uniqueTracks = new Set(ch.bestForTracks);
    assert.equal(uniqueTracks.size, ch.bestForTracks.length, `Duplicate track in bestForTracks on ${ch.id}`);
    for (const t of ch.bestForTracks) {
      assert.ok(VALID_TRACKS.includes(t), `Invalid track "${t}" on ${ch.id}`);
    }

    for (const strKey of ['name', 'gatekeeperTitle', 'whyItWorks', 'tacticalApproach', 'cadence']) {
      assert.equal(typeof ch[strKey], 'string');
      assert.ok(ch[strKey].trim().length >= 15, `Field "${strKey}" too short on ${ch.id}`);
    }
  }
});

test('Track mapping aligns 1-to-1 with trackFit.js TRACK_ORDER', () => {
  const mappedEngineKeys = Object.values(SOURCING_TRACK_TO_ENGINE_KEY).sort();
  assert.deepEqual(mappedEngineKeys, [...TRACK_ORDER].sort());

  // Every track has multiple sourcing channels
  for (const label of VALID_TRACKS) {
    const count = jsonChannels.filter((c) => c.bestForTracks.includes(label)).length;
    assert.ok(count >= 8, `Track "${label}" should be served by >= 8 channels, got ${count}`);
  }
});

test('whyItWorks is 1–2 sharp sentences on every channel', () => {
  for (const ch of jsonChannels) {
    const n = countSentences(ch.whyItWorks);
    assert.ok(
      n >= 1 && n <= 2,
      `Expected 1–2 sentences in whyItWorks on ${ch.id}, got ${n}: "${ch.whyItWorks}"`,
    );
  }
});

test('Partners do not filter fellows by referral source or promise priority treatment', () => {
  const broad = jsonChannels.filter((c) => c.signalTier === 'High-Volume Broad Intake');
  assert.equal(broad.length, 9);
  for (const ch of jsonChannels) {
    const combined = `${ch.whyItWorks} ${ch.tacticalApproach} ${ch.cadence}`;
    assert.doesNotMatch(combined, /fast.lane|guarantees? a|\$\d|filter before|list of names|(?:send|request|sync)(?: a)? (?:participant|release) roster/i, ch.id);
  }
  const alumni = jsonChannels.find((ch) => ch.id === 'crop-alumni-referral-loop');
  assert.match(alumni.tacticalApproach, /No nomination.*or faster review/);
});

test('Pre-release settings offer information only, never participant-level screening', () => {
  const prerelease = jsonChannels.filter((ch) => ch.signalTier === 'Pre-Release High-Access');
  assert.equal(prerelease.length, 2);
  assert.match(prerelease[0].tacticalApproach, /No auditions, scores or participant lists/);
  assert.match(prerelease[1].tacticalApproach, /no participant-level screening/);
});

test('The directory acknowledges existing CROP in-prison work and does not claim a standing calendar', () => {
  assert.match(jsonChannels[0].tacticalApproach, /CROP already runs Quest in CDCR facilities/);
  for (const ch of jsonChannels) assert.match(ch.cadence, /no standing commitment/);
});

test('Guardrails: zero cold/new-nonprofit framing and zero rejection language', () => {
  const bannedColdPhrases = [
    /introduce CROP/i,
    /introducing CROP/i,
    /brand[- ]new nonprofit/i,
    /new nonprofit/i,
    /cold[- ]call facility/i,
    /seek initial awareness/i,
  ];

  const bannedRejectionPhrases = [
    /\bweed out\b/i,
    /\bscreen out\b/i,
    /\bscreening out\b/i,
    /\bfilter out\b/i,
    /(?<!never\s)\breject(ed|ing|ion)?\b(?!\s+(?:tolerance|regulation|resilience|reps))/i,
    /\bnot a fit\b/i,
    /\bdisqualif(y|ied|ies)\b/i,
    /\bturn away\b/i,
  ];

  for (const ch of jsonChannels) {
    const allText = `${ch.whyItWorks} ${ch.tacticalApproach}`;
    for (const re of bannedColdPhrases) {
      assert.doesNotMatch(allText, re, `Banned cold-intro phrase ${re} found on ${ch.id}`);
    }
    for (const re of bannedRejectionPhrases) {
      assert.doesNotMatch(allText, re, `Banned rejection phrase ${re} found on ${ch.id}`);
    }
  }

  // Verify named bridges referenced in text match real BRIDGES names in trackFit.js
  const knownBridgeNames = Object.values(BRIDGES).map((b) => b.name);
  assert.ok(knownBridgeNames.includes('Digital Agility Bridge'));
  assert.ok(knownBridgeNames.includes('Start-Time Planning Bridge'));
  assert.ok(knownBridgeNames.includes('Stop-and-Report Safety Bridge'));
  assert.ok(knownBridgeNames.includes('Feedback-Loop Sprint'));
  assert.ok(knownBridgeNames.includes('De-escalation Reps Bridge'));
  assert.ok(knownBridgeNames.includes('Boundaries & Ethics Bridge'));
  assert.ok(knownBridgeNames.includes('Peer Handoff & Notes Bridge'));
});

test('filterSourcingChannels supports category, signalTier, region (+ statewide toggle), engine track key, and search query', () => {
  assert.equal(filterSourcingChannels().length, jsonChannels.length);

  const bayOnly = filterSourcingChannels({ region: 'Bay Area', includeStatewideInRegion: false });
  assert.equal(bayOnly.length, 3);
  assert.ok(bayOnly.every((c) => c.region === 'Bay Area'));

  const laWithStatewide = filterSourcingChannels({ region: 'Los Angeles', includeStatewideInRegion: true });
  assert.ok(laWithStatewide.every((c) => c.region === 'Los Angeles' || c.region === 'Statewide'));
  assert.ok(laWithStatewide.some((c) => c.region === 'Los Angeles'));

  const salesByEngineKey = filterSourcingChannels({ track: 'sales' });
  const salesByLabel = filterSourcingChannels({ track: 'Software Sales' });
  assert.deepEqual(salesByEngineKey, salesByLabel);

  const preRelease = filterSourcingChannels({ signalTier: 'Pre-Release High-Access' });
  assert.equal(preRelease.length, 2);

  const alumniSearch = filterSourcingChannels({ query: 'Ready 4 Life alumni' });
  assert.equal(alumniSearch.length, 1);
  assert.equal(alumniSearch[0].id, 'crop-alumni-referral-loop');
});
