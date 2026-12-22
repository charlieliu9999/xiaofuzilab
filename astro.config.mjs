import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { prepareAiNotes, getAiNotes, aiNotesIntegration } from './scripts/ai-notes.mjs';

prepareAiNotes();
export default defineConfig({
  site: 'https://charlie-blog.pages.dev',
  integrations: [
    sitemap({ customPages: [
      ...getAiNotes().map(note => new URL(note.href, 'https://charlie-blog.pages.dev').href),
      'https://charlie-blog.pages.dev/ai-agent/',
    ] }),
    aiNotesIntegration(),
  ],
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
