import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 10 节　成长三部曲：预训练 → 微调 SFT → 对齐 RLHF
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "只练接龙的模型，你问它“中国的首都是哪里？”，它可能接一句“美国的首都是哪里？”——因为网上常见的是一串题目，而不是问答。",
  "idea": "分三步培养：先博览群书学会语言和知识（预训练），再刷问答辅导题学会答题格式（SFT），最后让人类打分教它什么回答更好（RLHF）。",
  "mainLine": "同一个问题在三个阶段的模型里分别会被接成什么样，对比展示。",
  "sections": [
    "只会接龙的“书呆子”",
    "阶段一：预训练（数据量、成本、学到了什么）",
    "阶段二：SFT（人工写的示范问答）",
    "阶段三：RLHF（排序打分 → 奖励模型 → 调旋钮）",
    "三阶段对比表",
    "为什么说“能力来自预训练，礼貌来自对齐”"
  ],
  "python": [
    "三个阶段的训练样本长什么样（字典列表）",
    "把问答样本拼成接龙文本的函数"
  ],
  "jargon": [
    "Pre-training",
    "Base Model",
    "SFT",
    "Instruction Tuning",
    "RLHF",
    "Reward Model",
    "Alignment"
  ],
  "hook": "训练得再好，模型还是会一本正经地编造不存在的论文和人名。这是 bug 吗？"
}

export default function Chapter10() {
  return <ChapterDraft plan={plan} />
}
