import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 11 节　为什么 AI 会一本正经胡说八道
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "问 AI 一个冷门问题，它会编出一篇格式完美、引用齐全但完全虚构的回答，而且语气无比自信。",
  "idea": "从接龙本质理解：模型的目标是“接得像”，不是“接得对”；它没有“我不知道”的天然机制。理解根源后，才知道该怎么防。",
  "mainLine": "“今天天气很”接“好”不需要查证；但“某某大学 2019 年的校长是”接下去的名字，同样是按“像不像”接出来的。",
  "sections": [
    "幻觉长什么样",
    "根源一：目标是“通顺”不是“真实”",
    "根源二：知识被压缩进旋钮，细节会糊",
    "根源三：一旦开头接错，后面会将错就错（自回归）",
    "为什么语气那么自信",
    "减少幻觉：给资料（RAG）、让它说不知道、交叉验证"
  ],
  "python": [
    "一个只按“常见搭配”接龙的玩具，演示它如何编出不存在的人名"
  ],
  "jargon": [
    "Hallucination",
    "Grounding",
    "Calibration",
    "Factuality"
  ],
  "hook": "除了会编，模型还有容量上的硬限制：为什么聊得久了它会忘掉开头说过的话？"
}

export default function Chapter11() {
  return <ChapterDraft plan={plan} />
}
