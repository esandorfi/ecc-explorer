# ECC Explorer - Documentation Site Specification

## Overview

ECC Explorer is the documentation and catalog site for Everything Claude Code (ECC). Built with Astro + Starlight, it provides onboarding documentation, a searchable catalog of all artifacts, and a visual changelog timeline.

**Tech Stack:** Astro 6 + Starlight 0.38
**Location:** `_explorer/` directory at repo root
**Output:** Static site in `_explorer/dist/`

---

## Architecture

### Content Pipeline

```
Repo Source Files                    Astro Content Collections
─────────────────                    ─────────────────────────
skills/*/SKILL.md   ──┐
agents/*.md         ──┤── sync-content.mjs ──> src/content/generated/
commands/*.md       ──┘                         ├── skills/*.md
                                                ├── agents/*.md
                                                ├── commands/*.md
                                                └── catalog.json

CHANGELOG.md        ──── parsed at build time by Timeline.astro

Handwritten MDX     ──── src/content/docs/ (getting started, guides, architecture)
```

The `sync-content.mjs` script runs before each build/dev cycle. It:
1. Copies markdown files from repo root directories into `src/content/generated/`
2. Normalizes YAML frontmatter (injects missing frontmatter for ~21 command files)
3. Generates `catalog.json` manifest consumed by catalog page components

Generated content is **gitignored** - the repo source files remain the single source of truth.

### Directory Structure

```
_explorer/
├── package.json                    # Astro + Starlight deps
├── astro.config.mjs                # Starlight config + sidebar
├── tsconfig.json                   # TypeScript config
├── SPEC.md                         # This file
├── scripts/
│   └── sync-content.mjs            # Prebuild content sync
├── src/
│   ├── content.config.ts           # Zod schemas for collections
│   ├── content/
│   │   ├── docs/                   # Starlight docs (handwritten MDX)
│   │   │   ├── getting-started/
│   │   │   │   ├── index.mdx       # Welcome / landing page
│   │   │   │   ├── installation.mdx
│   │   │   │   └── concepts.mdx
│   │   │   ├── guides/
│   │   │   │   ├── shortform.mdx
│   │   │   │   ├── longform.mdx
│   │   │   │   ├── security.mdx
│   │   │   │   └── troubleshooting.mdx
│   │   │   ├── architecture/
│   │   │   │   └── how-it-works.mdx
│   │   │   └── contributing.mdx
│   │   └── generated/              # Auto-populated (gitignored)
│   │       ├── skills/*.md
│   │       ├── agents/*.md
│   │       ├── commands/*.md
│   │       └── catalog.json
│   ├── components/
│   │   ├── CatalogCard.astro       # Individual catalog card
│   │   ├── CatalogFilter.astro     # Search + filter controls
│   │   ├── CatalogGrid.astro       # Responsive card grid
│   │   ├── Timeline.astro          # Changelog timeline (parses CHANGELOG.md)
│   │   └── TimelineEntry.astro     # Single version entry
│   ├── pages/
│   │   ├── catalog/
│   │   │   ├── index.astro         # All items catalog
│   │   │   ├── skills/
│   │   │   │   ├── index.astro     # Skills listing
│   │   │   │   └── [slug].astro    # Skill detail
│   │   │   ├── commands/
│   │   │   │   ├── index.astro     # Commands listing
│   │   │   │   └── [slug].astro    # Command detail
│   │   │   └── agents/
│   │   │       ├── index.astro     # Agents listing
│   │   │       └── [slug].astro    # Agent detail
│   │   └── changelog.astro         # Changelog timeline page
│   └── styles/
│       └── custom.css              # Brand overrides + component styles
```

---

## Pages

### Documentation (Starlight)

| Route | Purpose |
|-------|---------|
| `/` | Landing page with hero, stats, guide links |
| `/getting-started/installation/` | Install instructions (npx, npm, source) |
| `/getting-started/concepts/` | Core concepts: agents, skills, commands, rules, hooks, MCP |
| `/guides/shortform/` | Condensed setup and philosophy guide |
| `/guides/longform/` | Deep-dive: tokens, memory, learning, evals, parallelization |
| `/guides/security/` | Attack vectors, sandboxing, CVEs, AgentShield |
| `/guides/troubleshooting/` | Common issues and solutions |
| `/architecture/how-it-works/` | System architecture, install pipeline, cross-harness |
| `/contributing/` | Contribution templates and PR process |

### Catalog (Custom Pages)

| Route | Purpose |
|-------|---------|
| `/catalog/` | All items grid with category tabs and search |
| `/catalog/skills/` | Skills listing with search filter |
| `/catalog/skills/[slug]/` | Individual skill detail (rendered SKILL.md) |
| `/catalog/commands/` | Commands listing with search filter |
| `/catalog/commands/[slug]/` | Individual command detail |
| `/catalog/agents/` | Agents listing with search + model filter |
| `/catalog/agents/[slug]/` | Individual agent detail (tools, model, instructions) |

### Changelog

| Route | Purpose |
|-------|---------|
| `/changelog/` | Visual timeline of versions parsed from CHANGELOG.md |

---

## Components

### CatalogCard

Renders a single catalog item as a clickable card.

**Props:**
- `name: string` - Display name
- `description: string` - One-line description
- `slug: string` - URL slug
- `category: 'skill' | 'command' | 'agent'` - Type badge
- `model?: string` - Model badge (agents only: opus/sonnet/haiku)
- `origin?: string` - Origin badge (skills only: ECC/Community)

**Data attributes:** `data-name`, `data-description`, `data-category`, `data-model` for client-side filtering.

### CatalogFilter

Search and filter controls for catalog pages.

**Props:**
- `totalCount: number` - Total item count
- `showModelFilter?: boolean` - Show model dropdown (agents page)

**Behavior:** Vanilla JS filter with 200ms debounce. Toggles card visibility via `display: none`. Updates count display.

### CatalogGrid

Responsive CSS grid container for CatalogCard components.

**Props:**
- `items: CatalogItem[]` - Array of items to render

**Layout:** `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))`

### Timeline

Parses `CHANGELOG.md` at build time and renders version entries.

**Parser:** Regex-based, recognizes:
- `## X.Y.Z - YYYY-MM-DD` as version headers
- `### Name` as section headers
- `- item` as list items under current section
- `### Highlights` section treated specially (shown expanded)

### TimelineEntry

Single version card in the timeline.

**Props:**
- `version: string` - Version number
- `date: string` - Release date
- `highlights: string[]` - Highlight bullet points (always visible)
- `sections: Section[]` - Collapsible sections with title and items

---

## Content Collections

### Schema Definitions (`content.config.ts`)

**skills:**
```ts
z.object({
  name: z.string(),
  description: z.string(),
  origin: z.string().optional(),
  slug: z.string().optional(),
  category: z.string().optional(),
})
```

**agents:**
```ts
z.object({
  name: z.string(),
  description: z.string(),
  tools: z.string().optional(),      // JSON-stringified array
  model: z.string().optional(),       // opus | sonnet | haiku
  slug: z.string().optional(),
  category: z.string().optional(),
})
```

**commands:**
```ts
z.object({
  name: z.string(),
  description: z.string(),
  slug: z.string().optional(),
  category: z.string().optional(),
})
```

---

## Sync Script (`scripts/sync-content.mjs`)

### Discovery Logic

Follows `scripts/ci/catalog.js:buildCatalog()`:
- **Skills:** `skills/*/SKILL.md` - directories with SKILL.md
- **Agents:** `agents/*.md` - all markdown files
- **Commands:** `commands/*.md` - all markdown files

### Frontmatter Normalization

| Source | Has Frontmatter? | Sync Behavior |
|--------|-----------------|---------------|
| Skills | Yes (name, description, origin) | Pass through, add slug + category |
| Agents | Yes (name, description, tools, model) | Pass through, stringify tools, add slug + category |
| Commands (with FM) | Partial (description only) | Preserve, add name from filename if missing |
| Commands (without FM) | No | Derive name from `# heading`, description from first paragraph |

### Output

- Individual normalized `.md` files in `src/content/generated/{skills,agents,commands}/`
- `catalog.json` manifest with arrays of `{ name, description, slug, [model], [origin] }`

---

## Styling

- **Base:** Starlight built-in CSS (dark/light mode, responsive, accessible)
- **Brand:** Custom accent color (#6366f1 indigo)
- **No Tailwind** - uses Starlight CSS custom properties
- **Component styles:** Scoped `<style>` blocks in each `.astro` component

---

## Scripts

```json
{
  "sync": "node scripts/sync-content.mjs",
  "dev": "node scripts/sync-content.mjs && astro dev",
  "build": "node scripts/sync-content.mjs && astro build",
  "preview": "astro preview"
}
```

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `astro` | Static site generator |
| `@astrojs/starlight` | Documentation theme (sidebar, search, dark mode) |
| `gray-matter` | YAML frontmatter parsing in sync script |

---

## Deployment

Static output to `_explorer/dist/`. Can be deployed to:
- **GitHub Pages** via workflow
- **Vercel/Netlify** with build command `cd _explorer && npm run build`
- **Any static host** - just serve `dist/`

Base path configuration (if needed): set `base` in `astro.config.mjs`.

---

## Future Enhancements

- [ ] Rules catalog page (language-specific rule browsing)
- [ ] MCP server catalog page
- [ ] Hook configuration reference
- [ ] i18n support (leverage existing translations in docs/ko-KR/, docs/zh-TW/, etc.)
- [ ] GitHub Actions workflow for automatic deployment
- [ ] Algolia or Pagefind search customization
- [ ] Image optimization for guide screenshots
