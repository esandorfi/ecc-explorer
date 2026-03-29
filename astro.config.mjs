import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://esandorfi.github.io',
  base: '/ecc-explorer',
  integrations: [
    starlight({
      title: 'Everything Claude Code',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/affaan-m/everything-claude-code' },
        { icon: 'x.com', label: 'X', href: 'https://x.com/affaanmustafa' },
      ],
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Getting Started',
          items: [
            { label: 'Welcome', slug: '' },
            { label: 'Installation', slug: 'getting-started/installation' },
            { label: 'Concepts', slug: 'getting-started/concepts' },
          ],
        },
        {
          label: 'Guides',
          items: [
            { label: 'Shortform Guide', slug: 'guides/shortform' },
            { label: 'Longform Guide', slug: 'guides/longform' },
            { label: 'Security Guide', slug: 'guides/security' },
            { label: 'Decision Framework', slug: 'guides/decision-framework' },
            { label: 'Troubleshooting', slug: 'guides/troubleshooting' },
            {
              label: 'Use Cases',
              items: [
                { label: 'Planning', slug: 'guides/use-cases/planning' },
                { label: 'Implementation', slug: 'guides/use-cases/implementation' },
                { label: 'Review', slug: 'guides/use-cases/review' },
                { label: 'Verification', slug: 'guides/use-cases/verification' },
                { label: 'Evaluation', slug: 'guides/use-cases/eval' },
              ],
            },
          ],
        },
        {
          label: 'Architecture',
          items: [
            { label: 'How ECC Works', slug: 'architecture/how-it-works' },
            { label: 'Data Structure', slug: 'architecture/data-structure' },
            { label: 'Pipeline', slug: 'architecture/pipeline' },
          ],
        },
        {
          label: 'Catalog',
          items: [
            { label: 'Browse All', link: '/catalog/' },
            { label: 'By Workflow', link: '/catalog/domains/' },
            { label: 'By Profile', link: '/catalog/profiles/' },
            { label: 'Skills', link: '/catalog/skills/' },
            { label: 'Commands', link: '/catalog/commands/' },
            { label: 'Agents', link: '/catalog/agents/' },
          ],
        },
        {
          label: 'Changelog',
          items: [
            { label: 'Timeline', link: '/changelog/' },
          ],
        },
        { label: 'Contributing', slug: 'contributing' },
      ],
    }),
  ],
});
