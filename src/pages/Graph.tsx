import { useEffect, useState } from 'react';
import { COLLECTIONS } from '../data';

interface GraphFile { nodes: { id: string; type: string; label: string; summary?: string; book: string; chapter?: number; sourceUrls?: string[] }[]; links: { source: string; target: string; relation: string }[] }
const PILOT = ['ai', 'scam', 'longevity'];

export default function Graph() {
  const [book, setBook] = useState('longevity');
  const [g, setG] = useState<GraphFile | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setG(null); setErr('');
    fetch(`data/graph/${book}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then(setG)
      .catch((e) => setErr(String(e)));
  }, [book]);
  const avail = COLLECTIONS.filter((c) => PILOT.includes(c.key));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-serif font-bold mb-1">主题知识图谱</h1>
      <p className="text-sm text-gray-500 mb-4">实体与关系来自书稿的 LLM 结构化抽取；点击节点查看摘要、一手来源与原书章节。</p>
      <div className="flex flex-wrap gap-1.5 mb-6">
        {avail.map((c) => (
          <span key={c.key} className={'chip ' + (book === c.key ? 'active' : '')} onClick={() => setBook(c.key)}>《{c.title}》</span>
        ))}
        {COLLECTIONS.filter((c) => !PILOT.includes(c.key)).length} 本待开放
      </div>
      {err && <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-800">图谱数据尚未生成（{err}）。跑 <code className="bg-gray-100 px-1">node pipeline/build-graph.mjs --book {book}</code> 与 LLM 抽取工作流后重试。</div>}
      {!err && !g && <div className="text-gray-400 py-16 text-center">加载中…</div>}
      {g && <p className="text-sm text-gray-500">{g.nodes.length} 节点 · {g.links.length} 关系（D3 可视化面板接入中）</p>}
    </div>
  );
}
