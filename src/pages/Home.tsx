import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cards, randCard } from '../data';
import CardItem from '../components/CardItem';

export default function Home() {
  const [r, setR] = useState(() => randCard());
  const roll = () => setR(randCard());
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <section className="text-center py-8">
        <div className="text-xs tracking-[0.4em] text-brand font-bold mb-3">DEEPDIVE LAB</div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold leading-snug">
          28 本手册 · 714 章的<span className="text-brand">两种新形态</span>
        </h1>
        <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
          内容来自深潜手册的多智能体调研流水线：每章实时联网检索、一手来源可点开验证。
          这里把同一份资产拆成两张更轻的皮——每天一句的语录卡片，和一张能跳转回原书的主题知识图谱。
        </p>
      </section>

      <section className="grid md:grid-cols-2 gap-5 my-8">
        <Link to="/cards" className="group rounded-2xl bg-white border border-gray-200 p-7 shadow-sm hover:shadow-md hover:border-brand transition-all">
          <div className="text-3xl">🃏</div>
          <h2 className="font-serif text-xl font-bold mt-3 group-hover:text-brand">语录卡片站</h2>
          <p className="text-sm text-gray-500 mt-2">714 张金句卡，附书名与章号出处。搜索、随机漫步、一键导入 inBox 笔记 App；卡片数据是纯文本文件，PR 即投稿。</p>
          <div className="mt-4 text-sm text-brand font-semibold">进入卡片站 →</div>
        </Link>
        <Link to="/graph" className="group rounded-2xl bg-white border border-gray-200 p-7 shadow-sm hover:shadow-md hover:border-brand transition-all">
          <div className="text-3xl">🕸️</div>
          <h2 className="font-serif text-xl font-bold mt-3 group-hover:text-brand">主题知识图谱</h2>
          <p className="text-sm text-gray-500 mt-2">从书稿提取实体与关系，D3 力导向可视化；点击节点看摘要与一手来源，一键跳回原书章节。试点 3 本，陆续开放。</p>
          <div className="mt-4 text-sm text-brand font-semibold">进入图谱 →</div>
        </Link>
      </section>

      <section className="rounded-2xl bg-white border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif font-bold">🎲 随机一句</h2>
          <button className="text-sm text-brand hover:underline" onClick={roll}>换一条</button>
        </div>
        <CardItem c={r} />
      </section>

      <section className="mt-10 rounded-2xl bg-gradient-to-r from-brand to-brand2 text-white p-7 text-center">
        <div className="font-serif text-lg font-bold mb-2">Code as Data · 开源共建</div>
        <p className="text-sm text-white/85 max-w-xl mx-auto">
          全部卡片是仓库里的纯文本时间戳文件（cards/&lt;key&gt;.txt）——改一个文件、提一个 PR，就完成一次投稿。
          采纳后自动构建上线。
        </p>
        <div className="mt-4 flex justify-center gap-3 text-sm">
          <a className="rounded-full bg-white text-brand px-4 py-1.5 font-semibold" href="https://github.com/Deepdive-press/handbooks-lab" target="_blank" rel="noopener">GitHub 仓库</a>
          <a className="rounded-full border border-white/60 px-4 py-1.5" href="/export/all-cards.txt" download>下载全量卡片</a>
        </div>
      </section>
    </div>
  );
}
