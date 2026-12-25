/**
 * 「LLM 数据流水线」—— 全站唯一主线。
 * 主线例句：输入「今天天气很」，预测下一个字「好」。
 * 每个站点对应一节或几节课，章节通过 pipeline.active 告诉顶部「Token 流过机器」条该点亮哪一站。
 */

export type StageId = 'input' | 'tokenize' | 'embed' | 'attention' | 'ffn' | 'output'

export interface Stage {
  id: StageId
  /** 白话站名 */
  name: string
  /** 导航条上的短名 */
  short: string
  /** 专业名，只用来“认脸熟” */
  term: string
  /** 主线例句在这一站长什么样 */
  sample: string
  /** 一句话说明这一站干了什么 */
  job: string
  /** 主讲章节 */
  chapter: string
  /** 站点色（CSS 变量） */
  color: string
}

export const MAIN_SENTENCE = '今天天气很'
export const MAIN_ANSWER = '好'
/** 点击整句主线时跳到的「整机俯瞰」章节 */
export const WHOLE_MACHINE_CHAPTER = '04'

/** 主线例句切成的 Token（编号是示意），tone 对应 CSS 里的 --tk-1..4 */
export const MAIN_TOKENS = [
  { text: '今天', id: 1234, tone: 1 },
  { text: '天气', id: 5678, tone: 2 },
  { text: '很', id: 90, tone: 3 },
] as const
export const ANSWER_TOKEN = { text: '好', id: 321, tone: 4 } as const

export const STAGES: Stage[] = [
  {
    id: 'input', name: '输入文字', short: '输入', term: 'Prompt',
    sample: '"今天天气很"',
    job: '你敲进去的一串字，也就是接龙的“开头”。',
    chapter: '13', color: 'var(--st-input)',
  },
  {
    id: 'tokenize', name: '切词', short: '切词', term: 'Tokenization',
    sample: '[今天][天气][很] → 1234, 5678, 90',
    job: '把文字切成小块，每块换成一个编号。',
    chapter: '05', color: 'var(--st-tokenize)',
  },
  {
    id: 'embed', name: '变特征表', short: '特征表', term: 'Embedding',
    sample: '天气 5678 → [1.0, 0.2, 0.0, 0.0]',
    job: '给每个词配一份“性格特征表”，意思相近的词数字也相近。',
    chapter: '06', color: 'var(--st-embed)',
  },
  {
    id: 'attention', name: '上下文关联', short: '看上下文', term: 'Self-Attention',
    sample: '“很”回头看：天气占 60%',
    job: '让每个词回头看看前面的词，读懂上下文。',
    chapter: '07', color: 'var(--st-attention)',
  },
  {
    id: 'ffn', name: '知识加工', short: '知识加工', term: 'FFN × N 层',
    sample: '“很”被补上：正面感 2.0',
    job: '从背过的知识里调出相关信息，一层层反复加工。',
    chapter: '08', color: 'var(--st-ffn)',
  },
  {
    id: 'output', name: '猜下一个字', short: '猜下一个字', term: 'Softmax / Sampling',
    sample: '好 62% · 热 15% · 冷 10%',
    job: '给所有候选字打分、换算成概率，再挑一个说出口。',
    chapter: '09', color: 'var(--st-output)',
  },
]

export const STAGE_MAP: Record<StageId, Stage> = Object.fromEntries(
  STAGES.map((s) => [s.id, s]),
) as Record<StageId, Stage>
