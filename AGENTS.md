# Blog publishing instructions

This is an Astro blog deployed automatically from GitHub `main` to Cloudflare Pages.

All AI agents working in this repository (Grok Bot, Codex, Claude Code, WorkBuddy, CodeBuddy, Hermes, and others) must follow this publishing standard. A machine-readable Chinese copy is published at `public/blog-publish-skill.md` and, after deployment, at `https://charlie-blog.pages.dev/blog-publish-skill.md`.

## Source of truth

- Canonical repository: `https://github.com/charlieliu9999/xiaofuzilab` (`main` branch, Astro + Cloudflare Pages).
- The old repository `charlieliu9999/xiaofuzi-lab` is archived and GitHub Pages is disabled. Never publish to that repository again.
- Live site: `https://charlie-blog.pages.dev`
- RSS: `https://charlie-blog.pages.dev/rss.xml`
- `charlieliu.blog` is unregistered. Do not use it in config, RSS, sitemap, canonical URLs, or links.

## Three content types

### 1. Markdown articles

- Path: `src/content/posts/<slug>.md`
- Live URL: `/posts/<slug>/`
- Required frontmatter:
  - `title`
  - `description`
  - `date` (`YYYY-MM-DD`)
  - `tags` (1–5 items; do not use `/` in a tag)
  - unique lowercase-hyphen `slug`
  - `draft` (`false` only when the article is ready for production; otherwise `true`)
- Do **not** repeat an H1 `# Title` at the top of the Markdown body. The template already renders `title` as the page heading.

### 2. HTML editorial / observation notes

- Path: `public/ai-notes/`
- Live URL: `/ai-notes/<file>`
- Prefer `public/ai-notes/<slug>/index.html` with a page `<title>` and description. Do not list the same piece again as a Markdown article.

### 3. Interactive learning app

- Path: `public/ai-agent/`
- Live URL: `/ai-agent/`
- Static asset prefixes must use `/ai-agent/`. Never use `/xiaofuzi-lab/`.

## Publish workflow

1. Confirm you are in `charlieliu9999/xiaofuzilab` and working from current `main`.
2. Create or update only the files that belong to the current task. Preserve unrelated working-tree changes.
3. For Markdown articles, fill the required frontmatter and keep `draft: false` only when the content is ready.
4. Run `npm run build` and confirm:
   - the build finishes with zero errors
   - the target route exists in `dist/`
   - `dist/rss.xml` and the sitemap contain no `charlieliu.blog`
5. Commit and push. If the current environment requires a pull request, open it against `main` and wait until the change is on `main`. Cloudflare Pages deploys automatically from `main`.
6. In GitHub checks, verify `build` (GitHub Actions) and `Cloudflare Pages`. `Workers Builds: xiaofuzilab` is a legacy unused check; its failure does not affect Pages deployment.
7. Perform live verification as specified below. Never claim publishing succeeded based only on `git push` or HTTP 200.

## Live verification (mandatory)

Missing paths on `charlie-blog.pages.dev` also return HTTP 200 with the homepage `<title>Charlie Liu</title>`. HTTP 200 alone is not proof that the target page is live.

Always verify all of the following, then report the verified live URL to the user:

1. The target URL returns HTTP 200 **and** `<title>` contains the actual article or page title.
2. Key body content is present, and the page has no `charlieliu.blog` links.
3. For Markdown articles, the entry appears in `https://charlie-blog.pages.dev/rss.xml` with `https://charlie-blog.pages.dev` URLs.
4. Report the verified live URL to the user.

## Optional final-pass prose review

Before publishing a completed Chinese blog post or editorial HTML note, optionally use the vendored `lieflat-less-ai-tone` Skill at `.agents/skills/lieflat-less-ai-tone/SKILL.md` **only when the writing-review task calls for it**. Read `docs/editorial-style-review.md` first.

- Perform factual, source, technical and medical review **before** the style pass. This Skill does not validate facts.
- Suggest minimal changes with rule-numbered diffs first; do not silently overwrite articles, commit, push or publish.
- Never edit clinical source reports, guideline quotations, check-item recommendations, ACRAC rules, mapping codes or underlying research evidence through this Skill.
- Preserve terminology, numbers, dates, medical conditions, qualifiers, certainty, links/citations, frontmatter, headings, Markdown/HTML structure and code verbatim.
- Continue to follow the existing `npm run build`, deployment and live-site verification requirements. Style review does not authorize deployment.
