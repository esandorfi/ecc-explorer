#!/usr/bin/env node
/**
 * Sync content from the ECC repo root into Astro content collections.
 *
 * Copies skills, agents, and commands markdown files into
 * src/content/generated/ with normalized frontmatter.
 *
 * Run before dev/build: `node scripts/sync-content.mjs`
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * Safely parse frontmatter. Falls back to manual regex parsing when
 * gray-matter's YAML parser chokes on unquoted colons in values.
 */
function safeParseFrontmatter(raw) {
  try {
    return matter(raw);
  } catch {
    // Manual fallback: extract frontmatter between --- delimiters
    const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) return { data: {}, content: raw };

    const fmBlock = match[1];
    const content = match[2];
    const data = {};

    for (const line of fmBlock.split('\n')) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const key = line.slice(0, colonIdx).trim();
      let val = line.slice(colonIdx + 1).trim();
      // Strip surrounding quotes
      if ((val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      data[key] = val;
    }

    return { data, content };
  }
}
const EXPLORER_ROOT = PROJECT_ROOT;
const REPO_ROOT = process.env.ECC_ROOT
  ? path.resolve(process.env.ECC_ROOT)
  : path.resolve(PROJECT_ROOT, '.ecc');

console.log(`[sync] ECC source: ${REPO_ROOT}`);
if (!fs.existsSync(REPO_ROOT)) {
  console.error(`[sync] ERROR: ECC_ROOT not found at ${REPO_ROOT}`);
  console.error('[sync] Run "bash scripts/fetch-ecc.sh" or set ECC_ROOT to your local ECC checkout');
  process.exit(1);
}

const GENERATED_DIR = path.join(EXPLORER_ROOT, 'src', 'content', 'generated');

// Ensure generated directories exist
const DIRS = ['skills', 'agents', 'commands'];
for (const dir of DIRS) {
  fs.mkdirSync(path.join(GENERATED_DIR, dir), { recursive: true });
}

// Clean previous generated files
for (const dir of DIRS) {
  const dirPath = path.join(GENERATED_DIR, dir);
  for (const file of fs.readdirSync(dirPath)) {
    fs.unlinkSync(path.join(dirPath, file));
  }
}

// ── Load registry ──────────────────────────────────────────────────
const registryPath = path.join(EXPLORER_ROOT, 'data', 'catalog-registry.json');
let registry = { domains: [], tools: {}, profiles: [] };
if (fs.existsSync(registryPath)) {
  registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
}

function getEnrichment(category, slug) {
  const key = `${category}:${slug}`;
  return registry.tools[key] || null;
}

const catalog = { skills: [], commands: [], agents: [], domains: registry.domains, profiles: registry.profiles };

// ── Skills ──────────────────────────────────────────────────────────
const skillsDir = path.join(REPO_ROOT, 'skills');
if (fs.existsSync(skillsDir)) {
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillFile)) continue;

    const raw = fs.readFileSync(skillFile, 'utf8');
    const { data, content } = safeParseFrontmatter(raw);

    const name = data.name || entry.name;
    const description = data.description || '';
    const origin = data.origin || 'ECC';

    const outContent = matter.stringify(content, {
      name,
      description,
      origin,
      slug: entry.name,
      category: 'skill',
    });

    fs.writeFileSync(
      path.join(GENERATED_DIR, 'skills', `${entry.name}.md`),
      outContent
    );

    const enrichment = getEnrichment('skill', entry.name);
    catalog.skills.push({
      name, description, slug: entry.name, origin,
      domain: enrichment?.domain || null,
      triggerQuestion: enrichment?.triggerQuestion || null,
      input: enrichment?.input || null,
      output: enrichment?.output || null,
      relatedTools: enrichment?.relatedTools || [],
      profileRelevance: enrichment?.profileRelevance || [],
    });
  }
}

// ── Agents ──────────────────────────────────────────────────────────
const agentsDir = path.join(REPO_ROOT, 'agents');
if (fs.existsSync(agentsDir)) {
  const entries = fs.readdirSync(agentsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;

    const raw = fs.readFileSync(path.join(agentsDir, entry.name), 'utf8');
    const { data, content } = safeParseFrontmatter(raw);
    const slug = entry.name.replace(/\.md$/, '');

    const name = data.name || slug;
    const description = data.description || '';
    const model = data.model || 'sonnet';
    const tools = data.tools || '[]';

    const outContent = matter.stringify(content, {
      name,
      description,
      model,
      tools: typeof tools === 'string' ? tools : JSON.stringify(tools),
      slug,
      category: 'agent',
    });

    fs.writeFileSync(
      path.join(GENERATED_DIR, 'agents', `${slug}.md`),
      outContent
    );

    const enrichment = getEnrichment('agent', slug);
    catalog.agents.push({
      name, description, slug, model, tools,
      domain: enrichment?.domain || null,
      triggerQuestion: enrichment?.triggerQuestion || null,
      input: enrichment?.input || null,
      output: enrichment?.output || null,
      relatedTools: enrichment?.relatedTools || [],
      profileRelevance: enrichment?.profileRelevance || [],
    });
  }
}

// ── Commands ────────────────────────────────────────────────────────
const commandsDir = path.join(REPO_ROOT, 'commands');
if (fs.existsSync(commandsDir)) {
  const entries = fs.readdirSync(commandsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;

    const raw = fs.readFileSync(path.join(commandsDir, entry.name), 'utf8');
    const { data, content } = safeParseFrontmatter(raw);
    const slug = entry.name.replace(/\.md$/, '');

    let name = data.name || data.description ? data.name : null;
    let description = data.description || '';

    // For files without frontmatter, derive from content
    if (!name && !description) {
      const lines = raw.trim().split('\n');
      const heading = lines.find((l) => l.startsWith('# '));
      name = heading ? heading.replace(/^#\s+/, '') : slug;
      const firstParagraph = lines.find(
        (l) => l.trim() && !l.startsWith('#') && !l.startsWith('---')
      );
      description = firstParagraph ? firstParagraph.trim() : '';
    }

    if (!name) name = slug;

    const outContent = matter.stringify(content || raw, {
      name,
      description,
      slug,
      category: 'command',
    });

    fs.writeFileSync(
      path.join(GENERATED_DIR, 'commands', `${slug}.md`),
      outContent
    );

    const enrichment = getEnrichment('command', slug);
    catalog.commands.push({
      name, description, slug,
      domain: enrichment?.domain || null,
      triggerQuestion: enrichment?.triggerQuestion || null,
      input: enrichment?.input || null,
      output: enrichment?.output || null,
      relatedTools: enrichment?.relatedTools || [],
      profileRelevance: enrichment?.profileRelevance || [],
    });
  }
}

// ── Write catalog manifest ──────────────────────────────────────────
fs.writeFileSync(
  path.join(GENERATED_DIR, 'catalog.json'),
  JSON.stringify(catalog, null, 2)
);

const total =
  catalog.skills.length + catalog.commands.length + catalog.agents.length;
console.log(
  `[sync] ${catalog.skills.length} skills, ${catalog.commands.length} commands, ${catalog.agents.length} agents (${total} total)`
);

// ── Registry validation ────────────────────────────────────────────
const allCatalogKeys = new Set([
  ...catalog.skills.map((s) => `skill:${s.slug}`),
  ...catalog.agents.map((a) => `agent:${a.slug}`),
  ...catalog.commands.map((c) => `command:${c.slug}`),
]);
const registryKeys = new Set(Object.keys(registry.tools));

const unregistered = [...allCatalogKeys].filter((k) => !registryKeys.has(k));
const stale = [...registryKeys].filter((k) => !allCatalogKeys.has(k));
const registered = [...allCatalogKeys].filter((k) => registryKeys.has(k));
const coverage = total > 0 ? ((registered.length / total) * 100).toFixed(1) : '0';

if (stale.length > 0) {
  console.log(`[sync] ERROR: ${stale.length} stale registry entries (tool removed): ${stale.join(', ')}`);
}
if (unregistered.length > 0) {
  console.log(`[sync] WARN: ${unregistered.length} tools without registry entry`);
}
console.log(`[sync] Registry coverage: ${registered.length}/${total} (${coverage}%)`);

// Write sync report (gitignored)
const report = {
  timestamp: new Date().toISOString(),
  total,
  registered: registered.length,
  unregistered: unregistered.length,
  stale: stale.length,
  coverage: `${coverage}%`,
  unregisteredTools: unregistered,
  staleTools: stale,
};
fs.writeFileSync(
  path.join(EXPLORER_ROOT, 'data', 'sync-report.json'),
  JSON.stringify(report, null, 2)
);
