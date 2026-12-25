import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 14 节　RAG 外挂知识库：把“闭卷考试”变成“开卷翻书”
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "模型的知识停在训练那天；问它公司内部制度或昨天的新闻，它要么说不知道，要么一本正经地编。",
  "idea": "回答之前先去资料库里搜出最相关的几段，塞进提示词，让模型“看着资料答题”。",
  "mainLine": "问“我们公司年假几天？”→ 先检索员工手册里的相关段落 → 拼进输入 → 模型基于资料接龙。在流水线第 ① 站之前加一步。",
  "sections": [
    "闭卷考试的两个硬伤：知识过期、不知道私有资料",
    "开卷翻书：检索 + 生成",
    "把文档切成小段",
    "用词向量找“意思最近”的段落（第 6 节回来了）",
    "把资料拼进提示词",
    "RAG vs 微调：什么时候用哪个",
    "RAG 也会失败：搜错、搜漏"
  ],
  "python": [
    "文档切段 split_chunks()",
    "用第 6 节的 dot() 做相似度检索",
    "拼接检索结果的 build_rag_prompt()"
  ],
  "jargon": [
    "RAG",
    "Retrieval",
    "Chunk",
    "Vector Database",
    "Embedding Model",
    "Top-k Retrieval"
  ],
  "hook": "能翻书还不够：查天气、算账、发邮件，这些事光靠“说”是做不成的。只会输出文字的模型，怎么动手？"
}

export default function Chapter14() {
  return <ChapterDraft plan={plan} />
}
