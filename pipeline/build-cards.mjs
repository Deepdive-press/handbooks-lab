// build-cards.mjs —— 语录卡片管线（Code as Data）
// 数据源：D:\AAA作品\领读\<key>\dayNN.html（714 张领读卡，字段恒定 day-no/h1/lead/要点/action/quote/next）
// 产物：cards/<key>.txt（inBox App 兼容时间戳格式，PR 投稿入口）+ data/cards.json（站点渲染）+ data/collections.ts（集合注册）
// 用法：node pipeline/build-cards.mjs [--src D:/AAA作品/领读]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const srcIdx = args.indexOf('--src');
const SRC = srcIdx >= 0 ? args[srcIdx + 1] : 'D:/AAA作品/领读';
const ROOT = path.resolve(import.meta.dirname, '..');

// 28 本注册表（移植自手册工具/make-cards.js BOOKS + make-blog.js line/date）
const BOOKS = [
  { key: 'web3', title: 'Web3 赚钱手册', short: 'Web3', line: 'money', date: '2026-10-06' },
  { key: 'ai', title: 'AI 赚钱手册', short: 'AI赚钱', line: 'money', date: '2026-10-07' },
  { key: 'privacy', title: 'AI 时代个人隐私与数据安全手册', short: '隐私', line: 'defense', date: '2026-10-24' },
  { key: 'indie', title: '独立开发出海手册', short: '出海', line: 'overseas', date: '2026-10-24' },
  { key: 'brand', title: '个人品牌与知识变现手册', short: '品牌', line: 'money', date: '2026-10-26' },
  { key: 'scam', title: '互联网赚钱避坑手册', short: '避坑', line: 'defense', date: '2026-10-27' },
  { key: 'coding', title: 'AI 编程从零到接单手册', short: '接单', line: 'money', date: '2026-10-29' },
  { key: 'w3sec', title: 'Web3 安全实操手册', short: 'Web3安全', line: 'defense', date: '2026-10-29' },
  { key: 'solo', title: '一人公司财务与合规手册', short: '一人公司', line: 'defense', date: '2026-10-29' },
  { key: 'osint', title: '公开信息调研术', short: '调研术', line: 'craft', date: '2026-10-31' },
  { key: 'onchain', title: '链上数据分析手册', short: '链上', line: 'craft', date: '2026-10-31' },
  { key: 'agent', title: 'AI Agent 搭建与自动化变现手册', short: 'Agent', line: 'money', date: '2026-10-31' },
  { key: 'factory', title: '桌面工厂：3D 打印与开源硬件变现手册', short: '桌面工厂', line: 'physical', date: '2026-11-07' },
  { key: 'game', title: '独立游戏开发与发行手册', short: '游戏', line: 'overseas', date: '2026-11-07' },
  { key: 'drama', title: 'AI 短剧创作与出海手册', short: '短剧', line: 'overseas', date: '2026-11-07' },
  { key: 'selfhost', title: '自托管与私人云手册', short: '自托管', line: 'infra', date: '2026-11-08' },
  { key: 'effi', title: 'AI 时代的个人效率系统', short: '效率', line: 'inner', date: '2026-11-08' },
  { key: 'pm', title: '预测市场与信息金融手册', short: '预测市场', line: 'craft', date: '2026-11-08' },
  { key: 'traffic', title: 'AI 流量手册：GEO 与投流', short: 'AI流量', line: 'money', date: '2026-11-08' },
  { key: 'eco', title: 'AI 生态市场手册', short: '生态', line: 'craft', date: '2026-11-08' },
  { key: 'ecom', title: 'AI 电商运营手册', short: '电商', line: 'money', date: '2026-11-18' },
  { key: 'nomad', title: '数字游民手册', short: '游民', line: 'overseas', date: '2026-11-18' },
  { key: 'silver', title: '银发生意手册', short: '银发', line: 'money', date: '2026-11-21' },
  { key: 'resale', title: '二手闲置生意手册', short: '二手', line: 'money', date: '2026-11-21' },
  { key: 'job', title: 'AI 求职手册', short: '求职', line: 'inner', date: '2026-11-21' },
  { key: 'cards', title: '收藏卡牌与评级手册', short: '卡牌', line: 'money', date: '2026-11-22' },
  { key: 'pet', title: '宠物经济手册', short: '宠物', line: 'money', date: '2026-11-22' },
  { key: 'longevity', title: '长寿与自我量化手册', short: '长寿', line: 'inner', date: '2026-11-22' },
];
const LINE_NAME = { money: '💰 赚钱线', craft: '🛠️ 手艺线', defense: '🛡️ 防线', overseas: '🚢 出海', physical: '🏭 实体', infra: '☁️ 基建', inner: '🧠 内功' };

// —— 提取函数（移植 make-cards.js field()/extract()） ——
function field(html, cls) {
  const m = html.match(new RegExp('<p class="' + cls + '">([\\s\\S]*?)<\\/p>'));
  return m ? m[1].trim() : '';
}
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function extract(html) {
  const h1 = strip((html.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || '');
  const dayNo = strip((html.match(/<p class="day-no">([\s\S]*?)<\/p>/) || [])[1] || '');
  const quote = strip(field(html, 'quote')).replace(/^一句带走[：:]\s*/, '');
  const action = strip((html.match(/<div class="action"><h2>[^<]*<\/h2><p>([\s\S]*?)<\/p><\/div>/) || [])[1] || '');
  const points = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => strip(m[1])).slice(0, 3);
  const day = (dayNo.match(/DAY\s+(\d+)\s*\/\s*(\d+)/) || []);
  const ch = (dayNo.match(/原书第\s*(\d+)\s*章/) || [])[1] || '';
  return { h1, quote, action, points, day: parseInt(day[1] || '0', 10), total: parseInt(day[2] || '0', 10), chapter: parseInt(ch || '0', 10) };
}
// 确定性时间戳：书上架日 09:00 起，每卡顺延 1 小时
function stampFor(date, i) {
  const d = new Date(date + 'T09:00:00+08:00');
  d.setHours(d.getHours() + i);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
// inBox 兼容卡片块：时间戳 / 正文 / —— 出处 / #标签（空行分隔）
function txtBlock(stamp, quote, chapter, title, short, lineName) {
  const src = chapter ? `——《${title}》第 ${chapter} 章` : `——《${title}》`;
  return `${stamp}\n${quote}\n${src}\n#${short}/${lineName.replace(/^\S+\s/, '')}`;
}

// —— 主流程 ——
fs.mkdirSync(path.join(ROOT, 'cards'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
const all = [];
const collections = [];
for (const b of BOOKS) {
  const dir = path.join(SRC, b.key);
  if (!fs.existsSync(dir)) { console.error('SKIP ' + b.key + '（缺目录 ' + dir + '）'); continue; }
  const files = fs.readdirSync(dir).filter((f) => /^day\d+\.html$/i.test(f)).sort();
  const cards = [];
  for (let i = 0; i < files.length; i++) {
    const html = fs.readFileSync(path.join(dir, files[i]), 'utf8');
    const x = extract(html);
    if (!x.quote) continue; // 无金句的卡不收
    const stamp = stampFor(b.date, i);
    const lineName = LINE_NAME[b.line] || b.line;
    cards.push({ key: b.key, title: b.title, short: b.short, line: b.line, lineName, day: x.day, total: x.total, chapter: x.chapter, h1: x.h1, quote: x.quote, action: x.action, points: x.points, stamp });
    all.push(cards[cards.length - 1]);
  }
  // txt：inBoxCard 兼容（时间戳 / 正文 / —— 出处 / #短名/书线，空行分隔）
  const txt = cards.map((c) => txtBlock(c.stamp, c.quote, c.chapter, c.title, c.short, c.lineName)).join('\n\n') + '\n';
  fs.writeFileSync(path.join(ROOT, 'cards', b.key + '.txt'), txt, 'utf8');
  collections.push({ ...b, count: cards.length });
  console.log(`OK ${b.key}: ${cards.length} 卡 → cards/${b.key}.txt`);
}

// data/cards.json（站点渲染：quote + 元数据；h1/points 供详情）
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'cards.json'), JSON.stringify({ updatedAt: new Date().toISOString().slice(0, 10), total: all.length, collections, cards: all }, null, 2), 'utf8');
// 全量导出（一键导入 inBox：全部 txt 拼接）
fs.mkdirSync(path.join(ROOT, 'public', 'export'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'export', 'all-cards.txt'), all.map((c) => txtBlock(c.stamp, c.quote, c.chapter, c.title, c.short, LINE_NAME[c.line])).join('\n\n') + '\n', 'utf8');
// data/collections.ts（集合注册，前端 import）
const ts = `// 自动生成：node pipeline/build-cards.mjs —— 手改请改 BOOKS 表后重新生成
export interface Collection { key: string; title: string; short: string; line: string; lineName: string; date: string; count: number; }
export const LINE_NAME: Record<string, string> = ${JSON.stringify(LINE_NAME)};
export const COLLECTIONS: Collection[] = ${JSON.stringify(collections.map((c) => ({ ...c, lineName: LINE_NAME[c.line] })), null, 2)};
`;
fs.writeFileSync(path.join(ROOT, 'data', 'collections.ts'), ts, 'utf8');
console.log(`CARDS_DONE total=${all.length} collections=${collections.length} → cards/ + data/cards.json + data/collections.ts`);
// 随机语录 API 快照（GH Pages 无后端方案）：预洗牌 50 条，CI 每日刷新
const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, 50).map(({ stamp, quote, title, chapter, short }) => ({ stamp, quote, source: `——《${title}》${chapter ? '第 ' + chapter + ' 章' : ''}`, tag: short }));
fs.mkdirSync(path.join(ROOT, 'public', 'api', 'quote'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'api', 'quote', 'random.json'), JSON.stringify({ count: shuffled.length, updatedAt: new Date().toISOString().slice(0, 10), quotes: shuffled }, null, 2), 'utf8');
