// build-graph.mjs —— 知识图谱启发式骨架（确定性层）
// 输入：D:\AAA作品\<书目录>\fragments\NN-*.html（.card 知识点 / .badge 难度受众 / .src 来源 / .sec-no 分类）
// 输出：data/graph/<key>.heuristic.json（书/章/知识点确定性节点与边）+ parts 清单供 LLM 层参考
// 用法：node pipeline/build-graph.mjs [--root D:/AAA作品]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const rIdx = args.indexOf('--root');
const SRCROOT = rIdx >= 0 ? args[rIdx + 1] : 'D:/AAA作品';
const ROOT = path.resolve(import.meta.dirname, '..');

const PILOT = [
  { key: 'ai', dir: 'AI手册', title: 'AI 赚钱手册' },
  { key: 'scam', dir: '避坑手册', title: '互联网赚钱避坑手册' },
  { key: 'longevity', dir: '长寿手册', title: '长寿与自我量化手册' },
];
const SITE = 'https://deepdive-press.github.io/handbooks';

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const escId = (s) => s; // id 用中文 label，JSON 安全

for (const b of PILOT) {
  const dir = path.join(SRCROOT, b.dir, 'fragments');
  const files = fs.readdirSync(dir).filter((f) => /^\d{2}-.*\.html$/i.test(f)).sort();
  const nodes = [];
  const links = [];
  const bookId = 'book:' + b.key;
  nodes.push({ id: bookId, type: 'book', label: b.title, book: b.key, summary: `${b.title}（深潜手册）` });
  let kn = 0;
  for (const f of files) {
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    const no = parseInt(f.slice(0, 2), 10) || 0;
    const chTitle = strip((html.match(/<h2[^>]*><span class="sec-no">[^<]*<\/span>([\s\S]*?)<\/h2>/) || (html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] ? [null, html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1]] : [])[1] || '') || `第 ${no} 章`;
    const part = strip((html.match(/PART\s*\d+[·・][^<"]*/.exec(html) || [''])[0]) || (html.match(/sec-no">([^<]*)</) || [])[1] || '');
    const chId = `ch:${b.key}:${no}`;
    nodes.push({ id: chId, type: 'chapter', label: `第 ${no} 章 ${chTitle}`.trim(), book: b.key, chapter: no, part });
    links.push({ source: bookId, target: chId, relation: 'contains' });
    // 知识点：div.card > .card-head h3
    const cards = [...html.matchAll(/<div class="card[^"]*">\s*<div class="card-head">([\s\S]*?)<\/div>/g)];
    for (const cm of cards) {
      const head = cm[1];
      const h3 = strip((head.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1] || '');
      if (!h3) continue;
      kn++;
      const id = `kn:${b.key}:${no}:${kn}`;
      const diff = (head.match(/badge r(\d)/) || [])[1] || '';
      const audience = strip((head.match(/适合[：:]([^<]*)/) || [])[1] || '');
      // 该 .card 块内的 src 链接（就近来源）
      const seg = html.slice(cm.index, (html.match(/<div class="card[^"]*">\s*<div class="card-head">[\s\S]*?<\/div>/g)?.findIndex((x) => x === cm[0]) ?? -1) >= 0 ? cm.index + cm[0].length + html.slice(cm.index + cm[0].length).search(/<div class="card[^"]*">\s*<div class="card-head">|<\/section>/) : undefined);
      const srcUrls = [...(html.slice(cm.index, cm.index + 4000).matchAll(/<a href="(https?:\/\/[^"]+)"/g))].map((m) => m[1]).slice(0, 4);
      nodes.push({ id, type: 'knowledge', label: h3, book: b.key, chapter: no, difficulty: diff ? '★'.repeat(+diff) : undefined, audience: audience || undefined, sourceUrls: srcUrls.length ? srcUrls : undefined });
      links.push({ source: chId, target: id, relation: 'contains' });
    }
  }
  const out = { book: b, updatedAt: new Date().toISOString().slice(0, 10), nodes, links, heuristicNote: '确定性骨架：book/chapter/knowledge 三层。概念实体与跨章关系由 LLM 层（ZCode 工作流）合并进 data/graph/<key>.json' };
  fs.mkdirSync(path.join(ROOT, 'data', 'graph'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'graph', b.key + '.heuristic.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log(`OK ${b.key}: ${nodes.length} 节点（book+chapter+knowledge=${kn}）/ ${links.length} 边 → data/graph/${b.key}.heuristic.json`);
}
console.log('GRAPH_HEURISTIC_DONE');
