import type { StageId } from './pipeline'

export interface ChapterMeta {
  /** 两位编号，同时用作路由：#/ch/01 */
  id: string
  num: number
  partId: number
  /** 完整标题 */
  title: string
  /** 侧边栏短标题 */
  short: string
  /** 副标题 */
  subtitle: string
  /** 「读完这一节，你能回答」 */
  goals: string[]
  /** 本节卡点一句话：显示在上一节末尾「下一节要解决的卡点」 */
  teaser: string
  /** 本节要用到的前置章节 */
  prereq?: string[]
  /** 顶部「Token 流过机器」条怎么高亮 */
  pipeline: {
    active: StageId[]
    /** 一句话：现在在看哪块零件 */
    note: string
  }
  minutes: number
  /** done = 已写完；draft = 已预留骨架，等待填充 */
  status: 'done' | 'draft'
}

export interface PartMeta {
  id: number
  title: string
  subtitle: string
}

export const PARTS: PartMeta[] = [
  { id: 1, title: '第一篇　告别黑盒', subtitle: '零算法入门“机器怎么学习”' },
  { id: 2, title: '第二篇　拆解 LLM', subtitle: '一句话是怎么变成答案的' },
  { id: 3, title: '第三篇　大模型怎么学聪明', subtitle: '训练、幻觉与能力边界' },
  { id: 4, title: '第四篇　从原理到应用', subtitle: 'Prompt、RAG 与 Agent' },
]

const FOUNDATION = '地基篇：先造出“带旋钮的机器”，流水线里每一站内部都是这种机器'

export const CHAPTERS: ChapterMeta[] = [
  // ───────────── 第一篇 ─────────────
  {
    id: '01', num: 1, partId: 1,
    title: '写死规则 vs 让电脑自己找规律',
    short: '写死规则 vs 自己找规律',
    subtitle: '从 if-else 到“带旋钮的机器”：什么是模型与参数',
    goals: [
      '为什么用 if-else 写不出一个会接龙的程序？',
      '“模型”和“参数”到底指什么？在电脑里长什么样？',
      '新闻里说的“70 亿参数”是什么意思？',
    ],
    teaser: '用 if-else 教电脑接龙，为什么写到宇宙毁灭也写不完？',
    pipeline: { active: [], note: FOUNDATION },
    minutes: 15, status: 'done',
  },
  {
    id: '02', num: 2, partId: 1,
    title: '猜错了就拧旋钮',
    short: '猜错了就拧旋钮',
    subtitle: '什么是训练、误差/损失、推理预测（不讲微积分，只讲直觉）',
    goals: ['旋钮是谁拧的？怎么知道该往哪边拧、拧多少？', '“损失”是什么？为什么要用误差的平方？', '训练和推理有什么区别？和 AI 聊天时它在学习吗？'],
    teaser: '奶茶机只有 2 个旋钮能手动试，可 70 亿个旋钮该怎么拧？',
    prereq: ['01'],
    pipeline: { active: [], note: FOUNDATION },
    minutes: 18, status: 'done',
  },
  {
    id: '03', num: 3, partId: 1,
    title: '什么是神经网络',
    short: '什么是神经网络',
    subtitle: '为什么一层简单算术叠起来就能变聪明',
    goals: ['一个“神经元”到底在算什么？', '为什么一定要有“激活函数”这道筛子？', '“层”和“深度”是什么意思？一个网络有多少旋钮？'],
    teaser: '直线骨架怎么拧都画不出“热过头就没人买”，机器的骨架要怎么升级？',
    prereq: ['01', '02'],
    pipeline: { active: [], note: FOUNDATION },
    minutes: 20, status: 'done',
  },

  // ───────────── 第二篇 ─────────────
  {
    id: '04', num: 4, partId: 2,
    title: '大模型的本质：超级文字接龙机',
    short: '本质：超级文字接龙机',
    subtitle: '为什么只会猜下一个字，却能聊天、写代码、做翻译',
    goals: [
      '大模型每一步到底在做什么？',
      '一整段回答是怎么“蹦”出来的？',
      '只会接龙，凭什么能聊天、翻译、写代码？',
      '接下来 5 节课要拆的“流水线”长什么样？',
    ],
    teaser: '工具造好了，可“什么都会的 AI”到底该练什么任务？',
    prereq: ['01', '03'],
    pipeline: {
      active: ['input', 'tokenize', 'embed', 'attention', 'ffn', 'output'],
      note: '整机俯瞰：先看清整台接龙机，后面 5 节逐站拆开',
    },
    minutes: 20, status: 'done',
  },
  {
    id: '05', num: 5, partId: 2,
    title: '分词 Token：电脑不认汉字，只认编号',
    short: '分词 Token',
    subtitle: '顺便解释为什么它数不清单词里有几个字母',
    goals: ['电脑为什么必须把字换成编号？', 'Token 是字、是词，还是别的？词表是怎么来的？', '为什么 AI 数不清 strawberry 里有几个 r？'],
    teaser: '神经网络只会做乘法加法，可“今天天气很”是一串汉字，电脑没法拿“天”去乘 0.5。',
    prereq: ['03', '04'],
    pipeline: { active: ['tokenize'], note: '第 ② 站：把“今天天气很”切成小块并编号' },
    minutes: 18, status: 'done',
  },
  {
    id: '06', num: 6, partId: 2,
    title: '词向量 Embedding：给每个词做一份“性格特征表”',
    short: '词向量 Embedding',
    subtitle: '电脑如何理解词与词的意思相近',
    goals: ['编号为什么不够用？', '一排数字怎么能代表“意思”？它存在哪里？', '怎么算两个词像不像？'],
    teaser: '“猫”是 1001、“狗”是 1002，在电脑眼里只是两个挨着的数，看不出它们意思相近。',
    prereq: ['05'],
    pipeline: { active: ['embed'], note: '第 ③ 站：把编号变成一份份“性格特征表”' },
    minutes: 20, status: 'done',
  },
  {
    id: '07', num: 7, partId: 2,
    title: '自注意力 Self-Attention：读懂上下文的关键',
    short: '自注意力 Self-Attention',
    subtitle: '怎么区分“吃苹果”和“买苹果手机”',
    goals: ['同一个词在不同句子里意思不同，模型怎么办？', 'Q / K / V 白话是什么？', '“很”是怎么回头找到“天气”的？为什么只能往前看？'],
    teaser: '“吃苹果”和“买苹果手机”里的“苹果”拿到的是同一份特征表，模型怎么分得清？',
    prereq: ['06'],
    pipeline: { active: ['attention'], note: '第 ④ 站：让“很”回头看看“今天”和“天气”' },
    minutes: 25, status: 'done',
  },
  {
    id: '08', num: 8, partId: 2,
    title: '知识库与叠罗汉：FFN 前馈网络与多层 Transformer',
    short: 'FFN 与多层 Transformer',
    subtitle: '模型把背过的世界知识存在哪',
    goals: ['“天气很”后面接“好”的常识存在哪？', 'FFN 和注意力怎么分工？', '为什么要叠几十层？“加回自己”有什么用？'],
    teaser: '注意力读懂了句子，却调不出“水在 100 度沸腾”这样背过的常识。',
    prereq: ['03', '07'],
    pipeline: { active: ['ffn'], note: '第 ⑤ 站：调出知识，一层层反复加工' },
    minutes: 22, status: 'done',
  },
  {
    id: '09', num: 9, partId: 2,
    title: '从打分到开口说话：概率与随机性',
    short: '概率与随机性',
    subtitle: '为什么同一个问题问 AI 两次，回答不太一样',
    goals: ['模型怎么给几万个候选字打分？', '分数怎么变成概率？又怎么挑出一个字？', '“温度”调的是什么？为什么同一个问题问两次答案不同？'],
    teaser: '流水线最后吐出的是一排数字，怎么变成一个具体的字说出口？',
    prereq: ['04', '08'],
    pipeline: { active: ['output'], note: '第 ⑥ 站：给候选字打分，挑出“好”' },
    minutes: 20, status: 'done',
  },

  // ───────────── 第三篇 ─────────────
  {
    id: '10', num: 10, partId: 3,
    title: '成长三部曲：预训练 → 微调 SFT → 对齐 RLHF',
    short: '成长三部曲',
    subtitle: '博览群书 → 刷问答辅导题 → 学做人规矩',
    goals: ['只会接龙的“毛坯模型”为什么不会好好聊天？', '预训练、SFT、RLHF 三个阶段分别喂了什么数据、改了多少旋钮？', '为什么说“知识来自预训练，格式来自微调，分寸来自对齐”？'],
    teaser: '只练接龙的模型，你问“中国的首都是哪里？”，它可能接一句“美国的首都是哪里？”',
    prereq: ['02', '04', '09'],
    pipeline: { active: ['tokenize', 'embed', 'attention', 'ffn', 'output'], note: '整机升级：这一节讲所有旋钮是怎么分三步练出来的' },
    minutes: 22, status: 'done',
  },
  {
    id: '11', num: 11, partId: 3,
    title: '为什么 AI 会一本正经胡说八道',
    short: 'AI 幻觉',
    subtitle: '从文字接龙本质理解“幻觉”',
    goals: ['“幻觉”是程序 bug，还是接龙机制的天性？', '为什么 AI 编造假论文、假人名时语气还那么笃定？', '日常使用和做产品时，有哪些真正管用的防幻觉办法？'],
    teaser: '训练得再好，模型还是会编出不存在的论文和人名，而且语气无比自信。',
    prereq: ['09', '10'],
    pipeline: { active: ['output'], note: '回到第 ⑥ 站：接得“通顺”不等于接得“真实”' },
    minutes: 18, status: 'done',
  },
  {
    id: '12', num: 12, partId: 3,
    title: '模型大小（7B / 70B）与记忆上限',
    short: '模型大小与上下文窗口',
    subtitle: '上下文窗口为什么不是无限的',
    goals: ['7B / 70B 占多大显存？参数越多就一定越好吗？', '“旋钮里的长期记忆”和“上下文窗口的短期桌面”有什么区别？', '为什么上下文窗口不能无限大？聊久了为什么会“忘事”？'],
    teaser: '聊到第 50 轮，AI 突然忘了你第一句说的名字；塞进一本书，它直接报错超出长度限制。',
    prereq: ['07', '08'],
    pipeline: { active: ['input', 'attention'], note: '关注输入长度与注意力开销：脑容量和桌面上限从哪来' },
    minutes: 20, status: 'done',
  },

  // ───────────── 第四篇 ─────────────
  {
    id: '13', num: 13, partId: 4,
    title: '提示词 Prompt 为什么有用',
    short: '提示词 Prompt',
    subtitle: '本质是在给文字接龙铺好轨道',
    goals: ['同一个模型，为什么换种问法答案质量差十倍？', '角色设定、给例子（Few-shot）在自注意力里是怎么起作用的？', '“请一步一步思考”为什么真能提高算术和推理正确率？'],
    teaser: '同样问“写个总结”，有人得到一句敷衍，有人得到一份条理清晰的报告。',
    prereq: ['04', '07', '09'],
    pipeline: { active: ['input'], note: '第 ① 站：改的是输入前文，倾斜的是整条接龙的概率表' },
    minutes: 18, status: 'done',
  },
  {
    id: '14', num: 14, partId: 4,
    title: 'RAG 外挂知识库',
    short: 'RAG 外挂知识库',
    subtitle: '把“闭卷考试”变成“开卷翻书”',
    goals: ['模型没学过的新新闻和公司内部文档，怎么让它准确回答？', '第 6 节的词向量和点积，是怎么帮 RAG 找到相关资料的？', '企业接入私有知识时，该选 RAG 还是选微调（SFT）？'],
    teaser: '模型的知识停在训练那天，问它公司上周刚发的制度，它要么说不知道，要么开始编。',
    prereq: ['06', '11', '13'],
    pipeline: { active: ['input'], note: '在第 ① 站之前加一步：先去资料库翻书，再把资料塞进输入' },
    minutes: 20, status: 'done',
  },
  {
    id: '15', num: 15, partId: 4,
    title: 'Tool Calling 与 Agent',
    short: 'Tool Calling 与 Agent',
    subtitle: '给只会说话的大脑装上手脚和工具',
    goals: ['只会输出文字的模型，到底是怎么“查实时天气”和“动手干活”的？', 'Agent 的“想 → 做 → 看 → 再想”循环是怎么转起来的？', '多步 Agent 为什么容易翻车？全书 15 节怎么串回同一台接龙机？'],
    teaser: '问 AI “北京现在几度？”，它只能凭旧记忆瞎猜；让它记备忘、订会议室，它只会口头教你怎么弄。',
    prereq: ['04', '13', '14'],
    pipeline: { active: ['output', 'input'], note: '把第 ⑥ 站的输出接回第 ① 站：装上手脚，形成“想→做→看”的闭环' },
    minutes: 22, status: 'done',
  },
]

export const CHAPTER_MAP: Record<string, ChapterMeta> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
)

export function chaptersOfPart(partId: number) {
  return CHAPTERS.filter((c) => c.partId === partId)
}

export function neighbors(id: string) {
  const i = CHAPTERS.findIndex((c) => c.id === id)
  return {
    prev: i > 0 ? CHAPTERS[i - 1] : undefined,
    next: i >= 0 && i < CHAPTERS.length - 1 ? CHAPTERS[i + 1] : undefined,
  }
}
