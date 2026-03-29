# ECC Explorer

Documentation and catalog site for [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) (ECC).

Browse **125+ skills**, **60+ commands**, and **28 agents** organized by workflow stage, with use case scenarios and input/output documentation.

## How It Works

This site fetches ECC content **at build time** via a sparse git checkout. No ECC code is stored in this repo.

```
ECC repo (sparse clone) → sync script → Astro content collections → static site
```

- **Daily rebuilds** via GitHub Actions pick up new ECC changes automatically
- Content enrichment (domains, I/O docs, profiles) lives in `data/catalog-registry.json`
- Built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build)

## Local Development

```bash
# Install dependencies
npm install

# Fetch ECC content + start dev server
npm run dev

# Or, if you have ECC checked out locally:
ECC_ROOT=../everything-claude-code npm run sync && npx astro dev
```

## Build

```bash
npm run fetch    # Sparse clone ECC content into .ecc/
npm run sync     # Generate content collections from ECC
npm run build    # Build static site to dist/
npm run preview  # Preview built site
```

## Project Structure

```
├── data/catalog-registry.json   # Domain grouping, I/O docs, profiles
├── scripts/
│   ├── fetch-ecc.sh             # Sparse clone ECC repo
│   └── sync-content.mjs         # Normalize + merge into catalog
├── src/
│   ├── content/docs/            # Handwritten documentation (MDX)
│   ├── components/              # Astro components (catalog, timeline)
│   ├── pages/                   # Dynamic routes (catalog, changelog)
│   └── styles/custom.css        # Brand overrides
├── .github/workflows/deploy.yml # GitHub Pages deployment
└── astro.config.mjs             # Starlight configuration
```

## Deployment

Deployed automatically via GitHub Actions to GitHub Pages on every push to `main` and on a daily schedule.

## License

MIT - see [LICENSE](LICENSE).

---

ECC Explorer is not affiliated with Anthropic. [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) is maintained by [@affaanmustafa](https://x.com/affaanmustafa).
