import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Astro bundles this helper for page rendering; import.meta.url may then point
// at dist chunks rather than source. npm/Cloudflare run from the project root.
const ROOT = process.cwd();
const PUBLIC = join(ROOT, 'public');
const NOTES = join(PUBLIC, 'ai-notes');
const known = {
  '/ai-notes/beyond-naive-rag/': {
    title: '超越简单 RAG：从相似文本检索到可验证的证据系统',
    description: '中文学习文章：证据覆盖、多种表示、推理检索、上下文干扰，以及检查推荐与标准映射的实验和自测。',
    category: '学习笔记', date: '2026-10-13', order: 4,
  },
  '/ai-notes/ris-pacs-blueprint/': {
    title: 'AI Native RIS/PACS 系统总体方案',
    description: '独立系统方案：从定义、18个功能域与72项功能，到数据架构、技术实现、部署及30项验收用例。',
    category: '独立方案', date: '2026-10-11', order: 0,
  },
  '/ai-notes/pacs-review/': {
    title: 'AI 原生影像平台 · 原文评审与建设方案',
    description: '保留原文评审、修订意见与建设思路；与独立的RIS/PACS系统总体方案分开呈现。',
    category: '评审资料', date: '2026-10-11', order: 1,
  },
  '/ai-notes/ris-pacs-market/': {
    title: 'AI Native RIS/PACS · 市场调查与市场分析',
    description: 'LLM赋能RIS/PACS+集成AI算法：两个市场分开算，升级窗口是否可行、多大空间、突破点在哪。',
    category: '商业分析', date: '2026-10-12', order: 2,
  },
  '/ai-notes/ai-agent-production/': {
    title: '从一条 Prompt 到生产级 Agent：Yarchi 长文精读',
    description: '10 种生产级 agent 方案、harness 六大件、五种常见模式、6 条共通规则与选型建议。',
    category: '学习笔记', date: '2026-10-13', order: 3,
  },
  '/ai-notes/realtime-venus/': {
    title: 'Realtime-Venus 深度调研：开源实时多模态 Agent 系统',
    description: '蚂蚁+清华开源的 OpenAI Realtime API 替代：双循环架构、三组件细节、benchmark 声明与验证、部署现实与风险判断。',
    category: '学习笔记', date: '2026-10-18', order: 5,
  },
  '/ai-notes/ai-native-pacs-design/': {
    title: 'AI-native PACS 产品设计',
    description: '完整产品定义：围绕临床问题组织工作，AI 先行起草、人审核签发；三条约束、自动化分级 A0–A4、十节点工作流与四层架构，附推导方法与检查清单。',
    category: '独立方案', date: '2026-11-01', order: 7,
  },
  '/ai-notes/ambitious-with-models/': {
    title: '如何对模型更有野心——Felix Rieseberg 教程精读',
    description: '野心分提速、高度、深度、广度四型：高度问目标之后的目标，深度用顶尖从业者的工具与外部裁判，广度把别的领域搬进来。',
    category: '学习笔记', date: '2026-10-27', order: 6,
  },
  '/ai-notes/ai-ghostwriting/': {
    title: '卖系统，不卖活儿——Dan Koe 谈 AI 代笔精读',
    description: '注意力决定生意上限，代笔要卖系统不卖单篇：提取声音、给内容派任务、为具体的人写、重质量、做分发；附 Eden 招生层与收入口径核查。',
    category: '学习笔记', date: '2026-11-08', order: 8,
  },
  '/ai-notes/build-skills-not-agents/': {
    title: '别建 agent，建 skill——Anthropic 演讲精读',
    description: '通用 agent 已经够用，缺的是领域专业知识：Skill 是装手艺的文件夹，渐进披露、与 MCP 互补；落到 PACS，是把影像科流程 know-how 沉淀成 Skill，而不是再造 agent。',
    category: '学习笔记', date: '2026-12-05', order: 9,
  },
  '/ai-notes/ambition-is-the-bottleneck/': {
    title: '你的野心，才是 Agent 的瓶颈——Addy Osmani 长文精读',
    description: '人是流水线的瓶颈，垃圾也会规模化：野心阶梯 2x 到 100x 对照 PACS 产品线，每多一个零都要靠验证和终止机制挣出来。',
    category: '学习笔记', date: '2026-12-08', order: 10,
  },
  '/ai-notes/agent-idea-to-production/': {
    title: '环转起来，才叫上生产——Anthropic FDE 方法精读',
    description: '卡住的不是技术，是责任；解法的心脏是评测迭代闭环，其余步骤给环供血。对照 PACS，现在的质控没有环，AI-native 要把环建进系统。',
    category: '学习笔记', date: '2026-12-09', order: 11,
  },
  '/ai-notes/ai-10x-2027-elad-gil/': {
    title: '能力指数涨，部署线性爬——Elad Gil 2027 预测精读',
    description: '能力指数增长、部署线性爬行，理解鸿沟与部署鸿沟越拉越大。对照 PACS，能力已经到了，医院信息化还停在外挂式 AI，鸿沟就是升级换代的窗口。',
    category: '学习笔记', date: '2026-12-19', order: 12,
  },
  '/ai-notes/agent-needs-a-stop-button/': {
    title: 'Agent 越能干，越要有人喊停——这一周三件事，讲的是同一个确认点',
    description: 'Claude Code 默认读外部文件、Anthropic 的 agent 团队一天发 61,435 次权限请求、GPT-6.3 越界继续比例升到 29.3%。自治的上限是确认点设计，对照 A0-A4 分级与评测闭环。',
    category: '学习笔记', date: '2026-12-19', order: 13,
  },
  '/ai-notes/ai-report-sign-again/': {
    title: 'AI 写的报告比医生少出错，主任这下敢签字吗',
    description: 'RSNA 三家 AI 起草报告同获 FDA Breakthrough，Mosaic 草稿无错误率 91.2% 对医生 83.0%，台大 87.6% 骨密度检查已有 AI 初稿。草稿过线之后，签字签的是责任，缺的是闭环证据。',
    category: '学习笔记', date: '2026-12-19', order: 14,
  },
  '/ai-notes/skill-stars-verified/': {
    title: 'Skill 涨星一周 7000，我把热门的都验了一遍',
    description: '榜单测的是传播。kb-retriever 五题全对，rea-video 逐镜全对，Scrapling 重度改版静默找错，Editkin 开源已冻结，popost 解析按条收费。star 是别人的确认点，你的确认点自己画。',
    category: '学习笔记', date: '2026-12-20', order: 15,
  },
  '/ai-notes/chinese-longform-wasteland/': {
    title: '简中区每天只有 30 篇长文，垂直赛道还是无人区',
    description: '过去 30 天活跃博主池只产出 925 篇长文，日均约 30 篇，周榜进前 100 只要 139 收藏。AI 观察进百率 2.2%，垂直赛道几乎没人写。我们写什么、不写什么，这篇说清。',
    category: '学习笔记', date: '2026-12-20', order: 16,
  },
  '/ai-notes/ai-10k-hospital-math/': {
    title: '月入1万的账，算到医院头上是另一回事',
    description: 'X 长文算月入1万美元的账，4个客户乘2500。搬到医院，1.4万套PACS存量、年均2400家进升级窗口、整单80万，AI不能单独收费，只能卖科室效率。证据和卖结果两条两边都成立。',
    category: '学习笔记', date: '2026-12-20', order: 17,
  },
  '/ai-notes/digital-human-skill-verified/': {
    title: '闲鱼120元一单的数字人Skill，我验完进了自己的管线',
    description: '闲鱼接单带火的数字人 Skill muse-digital-human，我们深核查收费段、单段验画面、多段验接缝、人耳验发音，47.7 秒口语版成片过关，正式进了自己的专家口播管线。',
    category: '学习笔记', date: '2026-12-21', order: 18,
  },
};

function htmlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || entry.name.startsWith('_') || entry.name === 'favorites') return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : entry.isFile() && /\.html$/i.test(entry.name) ? [path] : [];
  });
}
function text(value = '') {
  return value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}
function meta(html, name) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(["'])(.*?)\2/g)].map(m => [m[1].toLowerCase(), m[3]]));
    if (attrs.name?.toLowerCase() === name) return text(attrs.content || '');
  }
  return '';
}

// The index is derived from actual files: adding public/ai-notes/<slug>/index.html
// automatically adds a card. Never point at a sandbox attachment or a missing page.
export function getAiNotes() {
  return htmlFiles(NOTES).filter(path => path !== join(NOTES, 'index.html')).map(path => {
    const html = readFileSync(path, 'utf8');
    if (!/<html\b/i.test(html) || !/<title\b/i.test(html)) throw new Error(`Incomplete HTML topic: ${path}`);
    const relativePath = relative(PUBLIC, path).split(sep).join('/');
    const href = '/' + relativePath.replace(/index\.html$/, '');
    const selected = known[href] || {};
    return {
      href, relativePath,
      title: selected.title || text(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]) || href,
      description: selected.description || meta(html, 'description') || '打开完整HTML专题，支持返回目录与博客。',
      category: selected.category || 'HTML 专题',
      date: selected.date || meta(html, 'date'),
      order: selected.order ?? 100,
    };
  }).sort((a, b) => a.order - b.order || b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'zh-CN'));
}

const RETURN_NAV = `\n<!-- ai-notes-site-navigation:v1 -->
<style id="ai-notes-site-nav-style">
#ai-notes-site-nav{box-sizing:border-box;position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;max-width:calc(100vw - 24px);width:max-content;padding:8px 10px;border:1px solid #cad8df;border-radius:12px;background:#fff;color:#17334a;box-shadow:0 5px 24px #18324722;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
#ai-notes-site-nav a{display:inline-flex;color:#17334a;text-decoration:none;padding:7px 10px;border:0;border-radius:6px;margin:0;white-space:nowrap;font-size:13px;line-height:1.5}
#ai-notes-site-nav a:first-child{background:#eaf4f3;color:#075e69;font-weight:700}
#ai-notes-site-nav a:hover{background:#e8eef4}#ai-notes-site-nav a:focus-visible{outline:3px solid #a67120;outline-offset:2px}
body{padding-bottom:88px!important}@media(max-width:540px){#ai-notes-site-nav{gap:1px;padding:6px}#ai-notes-site-nav a{font-size:12px;padding:7px 8px}.to-top{bottom:82px!important}}
@media print{#ai-notes-site-nav{display:none!important}body{padding-bottom:0!important}}
</style>
<div id="ai-notes-site-nav" role="navigation" aria-label="博客返回导航"><a href="/ai-notes/">← HTML专题</a><a href="/posts/">博客文章</a><a href="/collection/">收藏原文</a><a href="/">首页</a></div>\n`;

export function decorateHtml(html) {
  if (html.includes('id="ai-notes-site-nav"')) return html;
  if (!/<\/body>/i.test(html)) throw new Error('HTML topic has no closing body');
  return html.replace(/<\/body>/i, RETURN_NAV + '</body>');
}

export function prepareAiNotes() {
  const source = join(ROOT, 'content/ai-notes/ris-pacs-blueprint');
  const parts = Array.from({ length: 10 }, (_, i) => readFileSync(join(source, `${String(i).padStart(2, '0')}.html`)));
  const bytes = Buffer.concat(parts);
  const expected = 'fc6ef28bc88e6dea4dcb828ce371778b38012a6a4a3a71dffe6bfbbecf182139';
  if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('RIS/PACS snapshot checksum mismatch; do not publish a truncated document');
  const destination = join(NOTES, 'ris-pacs-blueprint/index.html');
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, decorateHtml(bytes.toString('utf8')));
  for (const note of getAiNotes()) {
    const path = join(PUBLIC, note.relativePath);
    const html = readFileSync(path, 'utf8');
    const decorated = decorateHtml(html);
    if (html !== decorated) writeFileSync(path, decorated);
  }
}

export function verifyAiNotes(outputDir) {
  const notes = getAiNotes();
  const index = readFileSync(join(outputDir, 'ai-notes/index.html'), 'utf8');
  const home = readFileSync(join(outputDir, 'index.html'), 'utf8');
  if (!home.includes('/ai-notes/')) throw new Error('Homepage is missing HTML topics entry');
  for (const path of ['posts/index.html', 'collection/index.html']) {
    if (!existsSync(join(outputDir, path))) throw new Error(`Missing content channel: ${path}`);
  }
  for (const note of notes) {
    if (!index.includes(note.href)) throw new Error(`HTML index is missing ${note.href}`);
    const html = readFileSync(join(outputDir, note.relativePath), 'utf8');
    if (!html.includes('id="ai-notes-site-nav"') || !html.includes('href="/ai-notes/"')) throw new Error(`Missing return navigation: ${note.href}`);
    if (/(?:href|src)=["'](?:sandbox:|file:)/i.test(html)) throw new Error(`Local-only URL in published topic: ${note.href}`);
  }
  return notes.length;
}

export function aiNotesIntegration() {
  return { name: 'charlie-html-topics', hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const count = verifyAiNotes(fileURLToPath(dir));
      logger.info(`Verified ${count} complete HTML topics, their index and return navigation.`);
    },
  } };
}
