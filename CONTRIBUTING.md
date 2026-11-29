# 投稿指南（PR 即投稿）

所有卡片都是仓库里的纯文本文件——你不需要会前端，改一个 `.txt` 就完成投稿。

## 卡片格式（inBox App 兼容）

```
2026-11-22 09:00:00
把目标从「活得久」换成「健康年限更长」。
——《长寿与自我量化手册》第 1 章
#长寿/内功
```

- **第 1 行**：时间戳 `YYYY-MM-DD HH:mm:ss`（建议写你读到这句话的真实时间）
- **第 2 行**：金句正文（一句话，≤60 字最佳）
- **第 3 行**：出处，格式 `——《书名》第 N 章`
- **第 4 行**：标签 `#短名/书线`（短名见下表）
- 卡片之间空一行；一个 `cards/<key>.txt` 对应一本书

## 三步投稿

1. **改文件**：在 `cards/<key>.txt` 末尾追加你的卡片（新增金句也可以来自你自己的阅读，注明出处即可）
2. **本地校验**（可选）：`node scripts/validate.mjs`
3. **提 PR**：CI 会自动校验格式与重复；合并后自动构建上线

## 28 个集合与短名

web3 / ai / privacy / indie / brand / scam / coding / w3sec / solo / osint / onchain / agent /
factory / game / drama / selfhost / effi / pm / traffic / eco / ecom / nomad / silver / resale /
job / cards / pet / longevity（`cards/` 下每个 `.txt` 的文件名就是 key；对应完整书名见 [data/collections.ts](data/collections.ts)）

## 红线

- 不收录无出处的「名言」——查不到出处的句子宁可标注「出处存疑」也不要编造
- 不收涉及政治敏感、医疗处方、投资荐股的内容
- 保持一句话体量：这是卡片不是笔记，超过 100 字请拆分或精选
