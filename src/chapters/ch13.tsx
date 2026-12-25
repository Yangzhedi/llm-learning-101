import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 13 节　提示词 Prompt 为什么有用
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "同样问“写个总结”，有人得到一句敷衍，有人得到条理清晰的报告；模型没变，差在哪？",
  "idea": "提示词就是接龙的开头。开头铺得越清楚（角色、格式、例子、步骤），最顺的接法就越接近你想要的答案。",
  "mainLine": "“今天天气很”后面最可能是“好”；但开头改成“台风预警：今天天气很”，概率表就完全变了——这就是提示词的威力。",
  "sections": [
    "提示词 = 接龙的开头",
    "给角色：改变“最像的接法”",
    "给格式和例子：少样本提示",
    "一步步想：把推理过程也变成接龙",
    "系统提示词：产品偷偷加的开头",
    "写好提示词的检查清单"
  ],
  "python": [
    "拼接 system / few-shot / user 的 build_prompt()",
    "不同开头下概率表变化的对比推演表（示意）"
  ],
  "jargon": [
    "Prompt",
    "System Prompt",
    "Few-shot",
    "Zero-shot",
    "Chain of Thought",
    "Prompt Engineering"
  ],
  "hook": "提示词能铺轨道，但铺不出模型压根没学过的知识——比如你公司上周刚发的内部文件。怎么办？"
}

export default function Chapter13() {
  return <ChapterDraft plan={plan} />
}
