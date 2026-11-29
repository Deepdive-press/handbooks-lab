// validate.mjs —— PR 校验：txt 卡片格式 + 重复检测 + collections 注册一致性
// 用法：node scripts/validate.mjs （CI 与本地同一入口）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warns = [];

// 1. cards/*.txt 格式：非空、四行块（时间戳/正文/出处/#标签）、时间戳合法
const STAMP = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
const cardDir = path.join(ROOT, 'cards');
const files = fs.existsSync(cardDir) ? fs.readdirSync(cardDir).filter((f) => f.endsWith('.txt')) : [];
if (!files.length) errors.push('cards/ 目录没有任何 .txt 卡片文件');
const seenQuotes = new Map();
let total = 0;
for (const f of files) {
  const raw = fs.readFileSync(path.join(cardDir, f), 'utf8');
  if (!raw.trim()) { errors.push(`${f}: 空文件`); continue; }
  const blocks = raw.trim().split(/\n\s*\n/);
  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i].split('\n').map((s) => s.trim()).filter(Boolean);
    const where = `${f}#${i + 1}`;
    if (lines.length < 3) { errors.push(`${where}: 卡片不足 3 行（时间戳/正文/出处）`); continue; }
    if (!STAMP.test(lines[0])) errors.push(`${where}: 首行不是时间戳「YYYY-MM-DD HH:mm:ss」，实际「${lines[0].slice(0, 30)}」`);
    if (!lines[2].startsWith('——')) errors.push(`${where}: 第三行应以「——」开头（出处）`);
    if (!/#/.test(lines[lines.length - 1])) warns.push(`${where}: 末行缺少 #标签`);
    const q = lines[1];
    if (seenQuotes.has(q)) errors.push(`${where}: 金句与 ${seenQuotes.get(q)} 重复`);
    else seenQuotes.set(q, where);
    total++;
  }
}

// 2. collections 注册一致性：txt key 与 data/collections.ts 对齐
const colPath = path.join(ROOT, 'data', 'collections.ts');
if (!fs.existsSync(colPath)) errors.push('data/collections.ts 不存在（先跑 node pipeline/build-cards.mjs）');
else for (const f of files) {
  const key = f.replace('.txt', '');
  if (!fs.readFileSync(colPath, 'utf8').includes(`"key": "${key}"`)) errors.push(`cards/${f}: key「${key}」未在 data/collections.ts 注册`);
}

// 3. cards.json 与 txt 数量对账
const jsonPath = path.join(ROOT, 'data', 'cards.json');
if (fs.existsSync(jsonPath)) {
  const j = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  if (j.total !== total) errors.push(`data/cards.json total=${j.total} ≠ txt 卡片数 ${total}`);
}

console.log(`校验完成：${files.length} 个集合 / ${total} 张卡`);
for (const w of warns) console.log('  ⚠ ' + w);
if (errors.length) { for (const e of errors) console.error('  ✗ ' + e); process.exit(1); }
console.log('VALIDATE_OK');
