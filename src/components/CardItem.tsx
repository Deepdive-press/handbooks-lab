import { useState } from 'react';
import type { CardItem as Card } from '../data';
import { BOOK_HREF } from '../data';

export default function CardItem({ c, highlight }: { c: Card; highlight?: boolean }) {
  const [copied, setCopied] = useState(false);
  const plain = `${c.quote}\n——《${c.title}》第 ${c.chapter} 章\n#c${c.short}`;
  const copy = async () => {
    await navigator.clipboard.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <figure className={'rounded-2xl bg-white p-5 shadow-sm border ' + (highlight ? 'border-brand' : 'border-gray-200')}>
      <blockquote className={'card-quote text-ink ' + (highlight ? 'text-lg' : '')}>「{c.quote}」</blockquote>
      <figcaption className="mt-3 flex items-center gap-2 text-xs text-gray-400">
        <span className="rounded-full bg-paper px-2 py-0.5">{c.short}</span>
        <span>第 {c.chapter} 章 · DAY {c.day}/{c.total}</span>
        <span className="ml-auto flex items-center gap-2">
          <a className="hover:text-brand" href={BOOK_HREF(c.key)} target="_blank" rel="noopener" title="阅读原书本章">原书 ↗</a>
          <button className="hover:text-brand" onClick={copy}>{copied ? '已复制 ✓' : '复制'}</button>
        </span>
      </figcaption>
    </figure>
  );
}
