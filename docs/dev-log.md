2026-12-22T06:05:00Z

统一本仓库的博客发布文档，让所有 AI Agent 按同一套最新规范发布。

- 清理 `AGENTS.md` 顶部过期的 `<claude-mem-context>`，保留可选文风审校说明，并补全仓库、域名、三类内容、构建检查和线上核验规则。
- 新增公开机器可读规范 `public/blog-publish-skill.md`，部署后可通过 `https://charlie-blog.pages.dev/blog-publish-skill.md` 读取。
- 修正 `DEPLOY.md` 中过期的 GitHub 远程地址和 RSS 示例。

2026-12-21T14:35:44Z

将旧 Hugo 博客 `charlieliu9999/xiaofuzi-lab` 中的高价值学习内容迁入本 Astro 站点，并把站点 URL 从未注册的 `https://charlieliu.blog` 改为 `https://charlie-blog.pages.dev`。

- 迁入 Markdown 文章：Anthropic 20 篇精读指南、OpenClaw 医学影像研究 v1、OpenClaw Memory 研究 v2。
- 迁入静态学习应用 `public/ai-agent/`，把 `/xiaofuzi-lab/ai-agent` 前缀改为 `/ai-agent`。
- 未迁入 2026 年 3–6 月每日早报、占位文、会话记录、链接归档和内部作业文档。
- 导航与首页增加学习入口；RSS / sitemap / canonical 使用新域名。
- 去掉移动端导航里过时的 `::before` 缩写标签，避免「首页首页」这类重复文字。
