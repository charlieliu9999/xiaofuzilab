---
name: 个人博客发布规范
description: Charlie Liu 个人博客（charlieliu9999/xiaofuzilab）的统一发布规范。适用于 Grok Bot、Codex、Claude Code、WorkBuddy、CodeBuddy、Hermes 等所有 AI Agent。覆盖仓库与域名事实、三类内容目录、构建与 CI 检查，以及不得仅凭 git push 或 HTTP 200 判定上线成功的线上核验规则。
---

# 个人博客发布规范

任何 AI Agent 在本博客发布或更新内容时，都必须遵守本规范。仓库内的权威说明同时写在 `AGENTS.md`。本文件是可公开读取的机器可读副本，地址为：

`https://charlie-blog.pages.dev/blog-publish-skill.md`

## 单一事实来源

- 唯一发布仓库：`https://github.com/charlieliu9999/xiaofuzilab`
- 默认分支：`main`
- 技术栈：Astro + Cloudflare Pages
- 线上站点：`https://charlie-blog.pages.dev`
- RSS：`https://charlie-blog.pages.dev/rss.xml`

旧仓库 `charlieliu9999/xiaofuzi-lab` 已归档，并且 GitHub Pages 已关闭。禁止再向该仓库发布任何内容。

`charlieliu.blog` 尚未注册。禁止在配置、RSS、sitemap、canonical 或正文链接中使用该域名。

## 三类内容与目录

### 1. Markdown 文章

- 源文件：`src/content/posts/<slug>.md`
- 线上路径：`/posts/<slug>/`
- 必填 frontmatter：
  - `title`
  - `description`
  - `date`，格式 `YYYY-MM-DD`
  - `tags`，1–5 个；标签中不要使用 `/`
  - `slug`，全站唯一，仅使用小写英文字母与连字符
  - `draft`：只有内容已可上线时才写 `false`，否则写 `true`
- Markdown 正文顶部不要再写一遍 H1 `# Title`。页面模板会渲染 frontmatter 中的 `title`。

示例：

```markdown
---
title: "文章标题"
description: "用于列表、搜索和分享的摘要"
date: 2026-12-22
tags:
  - 标签1
  - 标签2
slug: article-slug
draft: false
---

## 第一节

正文从这里开始。
```

### 2. HTML 专题 / 观察笔记

- 源文件：`public/ai-notes/`
- 线上路径：`/ai-notes/<file>`
- 新专题优先使用 `public/ai-notes/<slug>/index.html`，并提供页面 `<title>` 与 description。
- 同一篇内容不要再重复做成 Markdown 文章。

### 3. 交互学习应用

- 源文件：`public/ai-agent/`
- 线上路径：`/ai-agent/`
- 静态资源前缀必须使用 `/ai-agent/`，禁止使用 `/xiaofuzi-lab/`。

## 构建与 CI 检查

在仓库根目录运行：

```bash
npm run build
```

构建后必须确认：

1. 构建以 0 个错误结束。
2. 目标路由已生成在 `dist/` 中。
3. `dist/rss.xml` 与 sitemap 中没有任何 `charlieliu.blog`。

GitHub 检查中需要确认：

- `build`（GitHub Actions）通过
- `Cloudflare Pages` 通过

`Workers Builds: xiaofuzilab` 是遗留且未使用的检查。它失败不影响 Cloudflare Pages 部署。

## 发布步骤

1. 确认当前仓库是 `charlieliu9999/xiaofuzilab`，并基于最新 `main` 工作。
2. 只修改当前任务相关文件，保留其他人或其他 Agent 的未提交改动。
3. 按内容类型写入正确目录，并满足对应格式要求。
4. 运行 `npm run build`，完成上述构建检查。
5. 提交并推送。若当前环境要求 Pull Request，则向 `main` 开 PR，并等到改动进入 `main`。Cloudflare Pages 会从 `main` 自动部署。
6. 等待 GitHub 检查与 Cloudflare Pages 部署完成。
7. 按下一节做线上核验。不得仅凭 `git push` 或 HTTP 200 声称发布成功。

## 线上核验（强制）

`charlie-blog.pages.dev` 上不存在的路径也会返回 HTTP 200，并且页面 `<title>` 是首页标题 `Charlie Liu`。因此 HTTP 200 本身不能证明目标页面已经上线。

必须同时完成以下核验，并向用户报告已核验的线上 URL：

1. 目标 URL 返回 HTTP 200，并且 `<title>` 包含该文章或页面的真实标题。
2. 页面包含关键正文内容，且没有 `charlieliu.blog` 链接。
3. 若发布的是 Markdown 文章，该条目必须出现在 `https://charlie-blog.pages.dev/rss.xml` 中，且 RSS 内链接使用 `https://charlie-blog.pages.dev`。
4. 向用户报告已核验的线上 URL。

## 可选文风审校

仅当写作审校任务明确要求时，才可在成稿后使用仓库内的 `lieflat-less-ai-tone` Skill（`.agents/skills/lieflat-less-ai-tone/SKILL.md`）。使用前先阅读 `docs/editorial-style-review.md`。

- 事实、来源、技术和医学复核必须在文风审校之前完成。该 Skill 不验证事实。
- 先给出带规则编号的最小 Diff，不要静默覆盖文章，也不要因此自动提交、推送或发布。
- 不得通过该 Skill 修改临床原始报告、指南引文、检查项目建议、ACRAC 规则、映射代码或底层研究证据。
- 术语、数字、日期、医学条件、限定语、确定性、链接/引用、frontmatter、标题、Markdown/HTML 结构和代码必须原样保留。
- 文风审校不能替代 `npm run build`、部署和线上核验，也不授权发布。
