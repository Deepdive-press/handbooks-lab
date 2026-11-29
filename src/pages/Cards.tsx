import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cards, COLLECTIONS } from '../data';
import CardItem from '../components/CardItem';

export default function Cards() {
  const [q, setQ] = useState('');
  const [line, setLine] = useState('__all__');
  const [book, setBook] = useState('__all__');
  const [rand, setRand] = useState<number | null>(null);

  const lines = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of COLLECTIONS) m.set(c.line, (m.get(c.line) ?? 0) + c.count);
    return [...m.entries()];
  }, []);

  const filtered = useMemo(() => {
    const v = q.trim().toLowerCase();
    return cards.cards.filter((c) => {
      const okL = line === '__all__' || c.line === line;
      const okB = book === '__all__' || c.key === book;
      const okQ = !v || (c.quote + c.h1 + c.title).toLowerCase().includes(v);
      return okL && okB && okQ;
    });
  }, [q, line, book, cards.cards]);

  const downloadAll = () => {
    const a = document.createElement('a');
    a.href = 'export/all-cards.txt';
    a.download = 'deepdive-cards-all.txt';
    a.click();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <h1 className="text-2xl font-serif font-bold">语录卡片</h1>
        <span className="text-sm text-gray-500">{cards.total} 张 · 来自 28 本手册 · 每张附出处与章号</span>
        <div className="ml-auto flex gap-2">
          <button
            className="rounded-full border border-brand text-brand px-4 py-1.5 text-sm hover:bg-brand hover:text-white transition-colors"
            onClick={() => setRand(Math.floor(Math.random() * filtered.length))}
          >
            🎲 随机漫步
          </button>
          <button
            className="rounded-full bg-brand text-white px-4 py-1.5 text-sm hover:bg-brand2 transition-colors"
            onClick={downloadAll}
            title="下载全部卡片的纯文本文件，可在 inBox App 一键导入"
          >
            ⬇️ 一键导入 inBox
          </button>
        </div>
      </div>

      {rand !== null && filtered[rand] && (
        <div className="mb-5 rounded-2xl border-2 border-brand bg-white p-5 shadow-sm">
          <div className="text-xs text-brand font-bold mb-2">🎲 随机漫步</div>
          <CardItem c={filtered[rand]} highlight />
        </div>
      )}

      <input
        className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-brand mb-3"
        placeholder="搜金句 / 书名 / 主题…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      <div className="flex flex-wrap gap-1.5 mb-2">
        <span className={'chip ' + (line === '__all__' ? 'active' : '')} onClick={() => { setLine('__all__'); setBook('__all__'); }}>全部</span>
        {lines.map(([l, n]) => (
          <span key={l} className={'chip ' + (line === l ? 'active' : '')} onClick={() => { setLine(l); setBook('__all__'); }}>
            {COLLECTIONS.find((c) => c.line === l)?.lineName ?? l} · {n}
          </span>
        ))}
      </div>
      {line !== '__all__' && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {COLLECTIONS.filter((c) => c.line === line).map((c) => (
            <span key={c.key} className={'chip ' + (book === c.key ? 'active' : '')} onClick={() => setBook(book === c.key ? '__all__' : c.key)}>
              《{c.title}》{c.count}
            </span>
          ))}
        </div>
      )}

      <div className="text-xs text-gray-400 mb-3">显示 {filtered.length} 张</div>
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((c, i) => <CardItem key={c.key + c.day} c={c} />)}
      </div>
      {filtered.length === 0 && (
        <div className="py-16 text-center text-gray-400">
          没有匹配的卡片 · 欢迎到 <Link className="text-brand" to="/graph">知识图谱</Link> 另辟蹊径，或提 PR 补卡
        </div>
      )}
    </div>
  );
}
