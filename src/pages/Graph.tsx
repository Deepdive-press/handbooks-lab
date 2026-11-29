import { useEffect, useMemo, useState } from 'react';
import { COLLECTIONS } from '../data';
import GraphCanvas, { TYPE_COLOR, TYPE_NAME, type GNode } from '../components/GraphCanvas';

interface GraphFile {
  book: { key: string; title: string };
  nodes: GNode[];
  links: { source: string; target: string; relation: string }[];
  updatedAt?: string;
}
const PILOT = ['ai', 'scam', 'longevity'];
const REL_NAME: Record<string, string> = {
  contains: '包含', mentions: '提及', cites: '引用', causes: '导致',
  contrasts: '对比', depends: '依赖', example: '示例', belongs: '属于',
};

export default function Graph() {
  const [book, setBook] = useState('longevity');
  const [g, setG] = useState<GraphFile | null>(null);
  const [fallback, setFallback] = useState(false);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState<GNode | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    setG(null); setErr(''); setSel(null); setFallback(false);
    const load = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))));
    load(`data/graph/${book}.json`)
      .catch(() => load(`data/graph/${book}.heuristic.json`).then((j) => { setFallback(true); return j; }))
      .then(setG)
      .catch((e) => setErr(String(e)));
  }, [book]);

  const match = useMemo(() => {
    if (!g || !q.trim()) return null;
    const v = q.trim().toLowerCase();
    return g.nodes.find((n) => n.label.toLowerCase().includes(v))?.id ?? null;
  }, [q, g]);
  useEffect(() => setFocusId(match), [match]);

  const types = useMemo(() => {
    if (!g) return [];
    const m = new Map<string, number>();
    for (const n of g.nodes) m.set(n.type, (m.get(n.type) ?? 0) + 1);
    return [...m.entries()];
  }, [g]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <h1 className="text-2xl font-serif font-bold">主题知识图谱</h1>
        {g && <span className="text-sm text-gray-500">{g.nodes.length} 节点 · {g.links.length} 关系{fallback && ' · 骨架版（LLM 概念层装配中）'}</span>}
      </div>
      <p className="text-sm text-gray-500 mb-4">实体与关系抽自书稿：知识点节点带难度与一手来源，点击节点看详情、跳原书章节。</p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {COLLECTIONS.filter((c) => PILOT.includes(c.key)).map((c) => (
          <span key={c.key} className={'chip ' + (book === c.key ? 'active' : '')} onClick={() => setBook(c.key)}>《{c.title}》</span>
        ))}
        <span className="chip opacity-60 cursor-default">其余 25 本待开放</span>
      </div>

      {err && (
        <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-800">
          图谱数据加载失败（{err}）。试点装配完成后重试；或跑 <code className="bg-gray-100 px-1">node pipeline/build-graph.mjs</code>。
        </div>
      )}

      {!err && !g && <div className="text-gray-400 py-20 text-center">加载中…</div>}

      {g && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <input
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-brand w-56"
              placeholder="搜节点（如：护城河）…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {types.map(([t, n]) => (
              <span key={t} className="inline-flex items-center gap-1 text-xs text-gray-500">
                <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: TYPE_COLOR[t] ?? '#999' }} />
                {TYPE_NAME[t] ?? t} {n}
              </span>
            ))}
          </div>
          <div className="relative rounded-2xl border border-gray-200 bg-white overflow-hidden" style={{ height: '68vh' }}>
            <GraphCanvas nodes={g.nodes} links={g.links} onSelect={setSel} focusId={focusId} />
            {sel && (
              <aside className="absolute right-0 top-0 bottom-0 w-80 bg-white/95 backdrop-blur border-l border-gray-200 p-5 overflow-y-auto shadow-lg">
                <button className="absolute right-3 top-3 text-gray-400 hover:text-ink" onClick={() => setSel(null)}>✕</button>
                <div className="inline-flex items-center gap-1.5 text-xs mb-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: TYPE_COLOR[sel.type] ?? '#999' }} />
                  {TYPE_NAME[sel.type] ?? sel.type}
                  {sel.difficulty && <span className="text-gray-400">· {sel.difficulty}</span>}
                </div>
                <h3 className="font-serif text-lg font-bold leading-snug mb-2">{sel.label}</h3>
                {sel.summary && <p className="text-sm text-gray-600 mb-3">{sel.summary}</p>}
                {sel.audience && <p className="text-xs text-gray-500 mb-1">适合：{sel.audience}</p>}
                {sel.book && (
                  <p className="text-xs text-gray-500 mb-3">
                    《{COLLECTIONS.find((c) => c.key === sel.book)?.title}》
                    {sel.chapter ? (
                      <>
                        {' · '}
                        <a className="text-brand hover:underline" target="_blank" rel="noopener"
                          href={`https://deepdive-press.github.io/handbooks/${encodeURIComponent(COLLECTIONS.find((c) => c.key === sel.book)?.title.replace(/\s+/g, '') ?? '')}.html#c${String(sel.chapter).padStart(2, '0')}`}>
                          读原书第 {sel.chapter} 章 ↗
                        </a>
                      </>
                    ) : null}
                  </p>
                )}
                {sel.sourceUrls && sel.sourceUrls.length > 0 && (
                  <div className="mt-2">
                    <div className="text-xs font-bold text-gray-500 mb-1">📎 一手来源</div>
                    <ul className="text-xs space-y-1">
                      {sel.sourceUrls.map((u) => (
                        <li key={u} className="truncate"><a className="text-brand hover:underline" href={u} target="_blank" rel="noopener">{u.replace(/^https?:\/\//, '').slice(0, 60)}</a></li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                  关联边：{g.links.filter((l) => l.source === sel.id || l.target === sel.id).length} 条
                </div>
              </aside>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">拖拽平移 · 滚轮缩放 · 点击节点开详情 · 再点空白处关闭。关系类型：{Object.entries(REL_NAME).map(([k, v]) => `${v}(${k})`).join(' / ')}</p>
        </>
      )}
    </div>
  );
}
