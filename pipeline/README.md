# 数据管线

## 卡片（build-cards.mjs）

```bash
node pipeline/build-cards.mjs --src D:/AAA作品/领读
```

读取 714 张领读卡（`领读/<key>/dayNN.html`，字段：day-no/h1/lead/三要点/action/quote/next），
每张卡取 `p.quote` 作为金句，生成：

- `cards/<key>.txt` —— inBox App 兼容时间戳纯文本（PR 投稿入口）
- `data/cards.json` —— 站点渲染数据
- `data/collections.ts` —— 28 本集合注册表
- `public/export/all-cards.txt` —— 一键导入用的全量拼接
- `public/api/quote/random.json` —— 随机语录 API 快照（50 条，CI 每日刷新）

领读卡源文件不在本仓库；`--src` 指向本地路径。改卡片请直接编辑 `cards/<key>.txt` 提 PR
（管线再生成会覆盖——手改卡片请 PR 到 txt，由维护者同步回源）。

## 图谱（build-graph.mjs，试点 ai/scam/longevity）

两段式：
1. **启发式层**（本仓库脚本）：解析 `fragments/*.html` 的 `.card`（知识点标题/难度/受众）、
   `.src`（声明 → 一手来源 URL + 检索日期 = 引用边）、`.sec-no`（三层分类）→ 确定性节点与边
2. **LLM 层**（维护者用 ZCode 动态工作流离线跑）：每章补充抽 3–6 个概念/人物/公司/政策实体与关系，
   合并进 `data/graph/<key>.json`（开源仓库零 API 依赖；贡献者不跑 LLM 也能投卡片）

节点 schema：`{id, type: concept|person|company|policy|tool, label, summary, book, chapter, sourceUrls[]}`
关系 schema：`{source, target, relation: belongs|cites|causes|contrasts|depends|example}`
