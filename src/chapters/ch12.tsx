import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 12 节　模型大小（7B / 70B）与记忆上限
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "聊到第 50 轮，AI 突然忘了你第一句说的名字；塞给它一本书让它总结，它说“超出长度限制”。",
  "idea": "分清两种“记忆”：旋钮里的长期知识（模型大小决定）和桌面上的短期草稿（上下文窗口决定）。注意力要两两对比，长度翻倍、计算量翻四倍，所以窗口不可能无限。",
  "mainLine": "“今天天气很”只有 3 个 Token；如果前面再加上一万字聊天记录，注意力要做多少次比较？",
  "sections": [
    "7B 是什么：70 亿个旋钮占多大内存",
    "参数越多越好吗：能力、成本与速度",
    "两种记忆：长期记忆 vs 工作台",
    "上下文窗口：桌面只能摊这么多纸",
    "为什么不能无限长：注意力的两两比较",
    "超出窗口时会发生什么",
    "产品里的“记忆功能”是怎么做的"
  ],
  "python": [
    "参数量 × 每个参数字节数 = 显存估算",
    "n 个 Token 两两比较次数的推演表（n × n）"
  ],
  "jargon": [
    "Parameters",
    "B (Billion)",
    "Context Window",
    "Context Length",
    "KV Cache",
    "Quantization"
  ],
  "hook": "理解了原理，就能更会用：为什么换一种问法，同一个模型的回答质量差那么多？"
}

export default function Chapter12() {
  return <ChapterDraft plan={plan} />
}
