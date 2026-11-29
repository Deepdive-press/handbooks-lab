import { Link, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Cards from './pages/Cards';
import Graph from './pages/Graph';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-brand to-brand2 text-white shadow">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-serif font-bold tracking-widest text-lg">
            <span className="inline-block w-6 h-6 rounded-full bg-white/20 text-center leading-6 text-sm">🤿</span>
            深潜实验室
          </Link>
          <nav className="ml-auto flex items-center gap-1 text-sm">
            <Link className="px-3 py-1.5 rounded-full hover:bg-white/15" to="/">首页</Link>
            <Link className="px-3 py-1.5 rounded-full hover:bg-white/15" to="/cards">语录卡片</Link>
            <Link className="px-3 py-1.5 rounded-full hover:bg-white/15" to="/graph">知识图谱</Link>
            <a className="px-3 py-1.5 rounded-full hover:bg-white/15" href="https://github.com/Deepdive-press/handbooks-lab" target="_blank" rel="noopener">GitHub</a>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/graph" element={<Graph />} />
        </Routes>
      </main>
      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400 space-y-1">
        <div>深潜手册 · DeepDive Press · 内容由 AI 辅助生成，经独立数字抽查与人工复核</div>
        <div>
          <a className="hover:text-brand" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>
          {' · '}
          <a className="hover:text-brand" href="https://deepdive-press.github.io/handbooks/" target="_blank" rel="noopener">书架主页</a>
          {' · '}
          <a className="hover:text-brand" href="https://x.com/Heson258" target="_blank" rel="noopener">@Heson258</a>
        </div>
      </footer>
    </div>
  );
}
