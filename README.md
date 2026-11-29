# 深潜实验室 · handbooks-lab

> 28 本深度手册、714 章的两种新形态：**语录卡片站**（一键导入 inBox 笔记 App）+ **主题知识图谱**（D3 实体关系可视化）。
> [深潜手册 · DeepDive Press](https://deepdive-press.github.io/handbooks/) 的内容实验场。

## 🃏 语录卡片

- **714 张金句卡**，每张附书名与章号出处——「完整版见原书」随时可跳转验证
- 卡片数据 = 仓库里的纯文本文件 `cards/<key>.txt`（inBox App 时间戳格式），**改文件、提 PR 就是投稿**
- 站点功能：书线与书名双级筛选、全文搜索、🎲 随机漫步、单卡复制、一键导入（全量 txt 下载）
- 免 Key 随机语录 API：`GET /api/quote/random.json`（每日自动刷新，可接 iOS 快捷指令 / Notion）

## 🕸️ 知识图谱（试点）

从书稿（fragments HTML）提取实体与关系：`div.src` 来源块天然是「声明 → 一手来源 URL」的引用边，
`.badge` 提供难度/受众属性。试点 3 本（ai / scam / longevity），每书 60–100 节点。
节点详情回链原书章节，与主站互为导流。

## 🛠 本地开发

```bash
npm install
npm run cards            # 生成 cards/*.txt + data/*.json（数据源见 pipeline/README.md）
npm run dev              # 本地开发
npm run build            # 产物 dist/
node scripts/validate.mjs  # 卡片格式校验（CI 同款）
```

## 📮 投稿（PR 即投稿）

1. 在 `cards/<key>.txt` 里追加卡片（格式：时间戳 / 金句 / `——出处` / `#标签`，空行分隔）
2. 若新增集合，同步注册 `data/collections.ts`（或改 `pipeline/build-cards.mjs` 的 BOOKS 表重新生成）
3. 提 PR → CI 自动校验格式与重复 → 合并后自动构建上线

详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 授权

内容 CC BY-NC-SA 4.0（署名-非商用-相同方式共享），AI 辅助生成并经独立数字抽查与人工复核。
