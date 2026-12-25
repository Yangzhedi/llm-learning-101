/**
 * 小白术语白话词典
 * ------------------------------------------------------------
 * 填写规范（后续补充新词时请保持一致）：
 *  - plain：一句大白话，不许出现另一个没解释过的术语；
 *  - analogy：生活类比，可选；
 *  - example：用主线例句「今天天气很 → 好」举例，可选；
 *  - chapter：主讲章节编号，词典会生成“去第 X 节看详解”的链接。
 */

export type GlossaryCategory = '机器学习地基' | 'LLM 内部零件' | '训练与能力' | '应用'

export interface GlossaryEntry {
  id: string
  term: string
  en?: string
  aliases?: string[]
  category: GlossaryCategory
  plain: string
  analogy?: string
  example?: string
  chapter?: string
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = ['机器学习地基', 'LLM 内部零件', '训练与能力', '应用']

export const GLOSSARY: GlossaryEntry[] = [
  // ── 机器学习地基 ──
  {
    id: 'rule-based', term: '写死规则', en: 'Rule-based', category: '机器学习地基',
    plain: '程序员把“遇到什么情况就怎么做”一条条写成 if-else，电脑只会照章执行。',
    analogy: '一本厚厚的员工操作手册，手册里没写的情况员工就傻眼。',
    chapter: '01',
  },
  {
    id: 'machine-learning', term: '机器学习', en: 'Machine Learning', category: '机器学习地基',
    plain: '不直接写规则，而是给电脑看大量例子，让它自己把规律“调”出来。',
    analogy: '不给孩子背语法书，而是让他听一万遍别人说话。',
    chapter: '01',
  },
  {
    id: 'model', term: '模型', en: 'Model', category: '机器学习地基',
    plain: '一台“带旋钮的计算机器”：先固定好计算步骤（骨架），旋钮的位置留给数据来决定。',
    analogy: '一台调音台：电路是固定的，推子推到哪儿决定了出来的声音。',
    example: '奶茶店的「杯数 = 旋钮A × 温度 + 旋钮B」就是一个最小的模型。',
    chapter: '01',
  },
  {
    id: 'parameter', term: '参数', en: 'Parameter / Weight', aliases: ['权重', '旋钮'], category: '机器学习地基',
    plain: '模型里那些可以调节的数字，也就是“旋钮”。模型学到的全部本事，都存在这些数字里。',
    analogy: '调音台上每一个推子的位置。',
    example: '“7B 模型”= 有大约 70 亿个旋钮。',
    chapter: '01',
  },
  {
    id: 'training', term: '训练', en: 'Training', category: '机器学习地基',
    plain: '拿着大量“题目 + 标准答案”，让模型先猜、再对答案、再微调旋钮，循环几百万次。',
    analogy: '学生反复做题对答案、订正错题。',
    chapter: '02',
  },
  {
    id: 'loss', term: '损失', en: 'Loss', aliases: ['误差'], category: '机器学习地基',
    plain: '一个衡量“这次猜得有多离谱”的分数。越小越好，训练就是想办法把它压低。',
    analogy: '考试扣掉的分。',
    chapter: '02',
  },
  {
    id: 'inference', term: '推理', en: 'Inference', aliases: ['预测'], category: '机器学习地基',
    plain: '旋钮已经调好、不再改动，拿模型去回答新问题的过程。你平时和 AI 聊天就是在“推理”。',
    analogy: '学生毕业后上岗干活，不再做练习题。',
    chapter: '02',
  },
  {
    id: 'neural-network', term: '神经网络', en: 'Neural Network', category: '机器学习地基',
    plain: '很多个“乘一乘、加一加、再过个筛子”的小单元，一层接一层叠起来组成的大模型骨架。',
    analogy: '工厂流水线：每个工位只做一件简单的小事，合起来能造出复杂产品。',
    chapter: '03',
  },
  {
    id: 'activation', term: '激活函数', en: 'Activation Function', category: '机器学习地基',
    plain: '神经元算完之后的一道“筛子”，比如“负数一律当 0”。有了它，网络才会“拐弯”，叠很多层才有意义。',
    chapter: '03',
  },
  {
    id: 'bias', term: '偏置', en: 'Bias', category: '机器学习地基',
    plain: '一种特殊的旋钮：不跟输入相乘，直接加在结果上，负责把整体结果往上或往下挪。',
    example: '奶茶公式「杯数 = w × 气温 + b」里的 b。',
    chapter: '01',
  },
  {
    id: 'training-data', term: '训练数据', en: 'Training Data', aliases: ['数据集'], category: '机器学习地基',
    plain: '用来拧旋钮的一大堆“题目 + 正确答案”。',
    example: '奶茶店五天的“气温 → 实际卖出杯数”。',
    chapter: '01',
  },
  {
    id: 'gradient', term: '梯度', en: 'Gradient', category: '机器学习地基',
    plain: '告诉每个旋钮“往哪边拧罚分会变小、这个方向有多陡”的指示牌。',
    analogy: '蒙眼下山时，脚底感觉到的坡度和朝向。',
    chapter: '02',
  },
  {
    id: 'gradient-descent', term: '梯度下降', en: 'Gradient Descent', category: '机器学习地基',
    plain: '训练时最常用的拧旋钮方法：每次都朝着让罚分变小的方向，把所有旋钮各挪一小步，反复进行。',
    analogy: '蒙着眼睛一小步一小步走下山。',
    chapter: '02',
  },
  {
    id: 'learning-rate', term: '学习率', en: 'Learning Rate', category: '机器学习地基',
    plain: '每次拧旋钮的步子大小。太小学得慢，太大会冲过头、来回横跳甚至越拧越离谱。',
    chapter: '02',
  },
  {
    id: 'backprop', term: '反向传播', en: 'Backpropagation', category: '机器学习地基',
    plain: '旋钮成千上万时，从输出端往回倒推、一次算出每个旋钮各该担多少“责任”（该往哪拧多少）的高效记账方法。',
    chapter: '02',
  },
  {
    id: 'neuron', term: '神经元', en: 'Neuron', aliases: ['单元'], category: '机器学习地基',
    plain: '神经网络里最小的计算单元，只做三步算术：每个输入乘以各自的权重 → 全部加起来再加偏置 → 过一道筛子。',
    analogy: '一个只关心某一项指标的小评委。',
    chapter: '03',
  },
  {
    id: 'weighted-sum', term: '加权求和', en: 'Weighted Sum', category: '机器学习地基',
    plain: '每个数先乘上自己的“重要程度”（权重），再全部加起来。',
    example: '期末总评 = 0.3 × 平时分 + 0.7 × 考试分。',
    chapter: '03',
  },
  {
    id: 'relu', term: 'ReLU', category: '机器学习地基',
    plain: '最常用的激活函数：负数变成 0，正数原样不动。写成公式是 max(0, x)。',
    chapter: '03',
  },
  {
    id: 'layer', term: '层', en: 'Layer', aliases: ['隐藏层'], category: '机器学习地基',
    plain: '并排摆在一起、同时干活的一组神经元。夹在输入和输出中间、外面看不见的层叫“隐藏层”。',
    chapter: '03',
  },
  {
    id: 'deep-learning', term: '深度学习', en: 'Deep Learning', category: '机器学习地基',
    plain: '用层数很多（“深”）的神经网络来做机器学习。大模型就属于深度学习。',
    chapter: '03',
  },

  // ── LLM 内部零件 ──
  {
    id: 'llm', term: '大语言模型', en: 'Large Language Model, LLM', category: 'LLM 内部零件',
    plain: '一台参数特别多、读过海量文字的“文字接龙机”：给它一段文字，它猜下一个字。',
    example: '输入“今天天气很”，它猜“好”。',
    chapter: '04',
  },
  {
    id: 'next-token', term: '预测下一个词', en: 'Next Token Prediction', category: 'LLM 内部零件',
    plain: '大模型每一步唯一在做的事：看着前面的文字，猜紧接着的下一个 Token。',
    chapter: '04',
  },
  {
    id: 'self-supervised', term: '自监督学习', en: 'Self-supervised Learning', category: 'LLM 内部零件',
    plain: '题目和答案都从原始文字里自动生成、不需要人工标注的学习方式。遮住一句话的下一个字，被遮住的字就是答案。',
    example: '“今天天气很好”可以自动拆出“今天天气很 → 好”这样的练习题。',
    chapter: '04',
  },
  {
    id: 'autoregressive', term: '自回归', en: 'Autoregressive', category: 'LLM 内部零件',
    plain: '把刚猜出来的字接到输入末尾，再猜下一个，如此循环，一个字一个字往外蹦。',
    analogy: '成语接龙：每次都拿“目前为止的整串”去接下一个。',
    example: '“今天天气很” → “好” → “今天天气很好” → “，” → …',
    chapter: '04',
  },
  {
    id: 'token', term: 'Token', aliases: ['词元'], category: 'LLM 内部零件',
    plain: '模型处理文字的最小单位，可能是一个字、一个词，也可能是半个英文单词。每个 Token 有一个编号。',
    example: '“今天天气很”可能被切成 [今天][天气][很] 三个 Token。',
    chapter: '05',
  },
  {
    id: 'tokenizer', term: '分词器', en: 'Tokenizer', category: 'LLM 内部零件',
    plain: '负责“切词 + 查编号”的工具，是文字进入模型的第一道门。',
    chapter: '05',
  },
  {
    id: 'embedding', term: '词向量', en: 'Embedding', aliases: ['嵌入'], category: 'LLM 内部零件',
    plain: '给每个 Token 配的一排数字，像一份“性格特征表”。意思相近的词，这排数字也相近。',
    analogy: '用“甜度、温度、咖啡因……”一排分数来描述一种饮料。',
    chapter: '06',
  },
  {
    id: 'vector', term: '向量', en: 'Vector', category: 'LLM 内部零件',
    plain: '其实就是“一排数字”，在 Python 里就是一个装满数字的列表，比如 [0.2, -1.3, 0.8]。',
    chapter: '06',
  },
  {
    id: 'attention', term: '自注意力', en: 'Self-Attention', category: 'LLM 内部零件',
    plain: '让句子里每个词回头看看其他词，决定“我该重点参考谁”，从而读懂上下文。',
    example: '“很”会重点参考“天气”，于是知道后面该接形容天气的词。',
    chapter: '07',
  },
  {
    id: 'qkv', term: 'Q / K / V', en: 'Query / Key / Value', category: 'LLM 内部零件',
    plain: 'Q 是“我想找什么”，K 是“我身上贴的标签”，V 是“我真正能提供的内容”。注意力就是拿 Q 去匹配 K，再按匹配度取 V。',
    analogy: '去图书馆：Q 是你的需求，K 是书脊上的标签，V 是书的内容。',
    chapter: '07',
  },
  {
    id: 'ffn', term: '前馈网络', en: 'Feed-Forward Network, FFN', category: 'LLM 内部零件',
    plain: '每层里负责“调取并加工知识”的那部分，其实就是第 3 节那种神经网络。一般认为模型背下来的世界常识大量存在这里。',
    analogy: '一面贴满“看到某种暗号就补充某条知识”的便签墙。',
    chapter: '08',
  },
  {
    id: 'transformer', term: 'Transformer', category: 'LLM 内部零件',
    plain: '当今大模型通用的骨架设计：“注意力 + 前馈网络”组成一层，再把同样的层叠几十次。',
    chapter: '08',
  },
  {
    id: 'logits', term: '打分', en: 'Logits', category: 'LLM 内部零件',
    plain: '模型给词表里每个候选 Token 打的原始分数，还没换算成概率。',
    chapter: '09',
  },
  {
    id: 'softmax', term: 'Softmax', category: 'LLM 内部零件',
    plain: '一个把“一堆分数”换算成“加起来等于 100% 的概率”的公式。',
    example: '好 62%、热 15%、冷 10% ……加起来正好 100%。',
    chapter: '09',
  },
  {
    id: 'temperature', term: '温度', en: 'Temperature', category: 'LLM 内部零件',
    plain: '控制“挑字时有多敢冒险”的旋钮：温度低就几乎总挑最稳的字，温度高就更随机、回答更多样（但不会因此更聪明）。',
    chapter: '09',
  },
  {
    id: 'vocabulary', term: '词表', en: 'Vocabulary', category: 'LLM 内部零件',
    plain: '分词器手里的那本“小块 → 编号”对照表，一般有几万到十几万条。模型只认识词表里有的小块。',
    example: '{"今天": 1234, "天气": 5678, "很": 90, …}',
    chapter: '05',
  },
  {
    id: 'bpe', term: 'BPE 字节对编码', en: 'Byte Pair Encoding', category: 'LLM 内部零件',
    plain: '一种自动生成词表的方法：从单个字出发，反复把语料里最常挨在一起的两块合并成一块。常见词最后会变成整块，生僻词保持拆碎。',
    chapter: '05',
  },
  {
    id: 'dot-product', term: '点积', en: 'Dot Product', category: 'LLM 内部零件',
    plain: '两排数字对应位置相乘，再全部加起来。结果越大，说明两排数字越“像”。',
    example: '[1.0, 0.2] 和 [0.9, 0.1] 的点积 = 0.9 + 0.02 = 0.92。',
    chapter: '06',
  },
  {
    id: 'causal-mask', term: '因果遮罩', en: 'Causal Mask', category: 'LLM 内部零件',
    plain: '自注意力里的一条规矩：每个词只能回头看前面的词，不能偷看后面的词，否则训练时就等于偷看了答案。',
    chapter: '07',
  },
  {
    id: 'multi-head', term: '多头注意力', en: 'Multi-Head Attention', category: 'LLM 内部零件',
    plain: '同一层里同时开几十组注意力，每组用自己的一套旋钮，从不同角度“回头看”（有的看修饰关系，有的看时间，有的看指代）。',
    chapter: '07',
  },
  {
    id: 'residual', term: '残差连接', en: 'Residual Connection', category: 'LLM 内部零件',
    plain: '每个零件算出的结果不是替换原来的特征表，而是“加”到原来的特征表上。这样原有信息不会丢，几十层叠起来也稳定。',
    example: '新的“很” = 原来的“很” + 从别的词那里听来的信息。',
    chapter: '08',
  },
  {
    id: 'sampling', term: '采样', en: 'Sampling', category: 'LLM 内部零件',
    plain: '按概率“抽签”选下一个字：概率高的更容易被抽中，但概率低的也有机会。',
    analogy: '转抽奖转盘，扇形越大越容易被指针停到。',
    chapter: '09',
  },
  {
    id: 'top-p', term: 'Top-p / Top-k', en: 'Nucleus Sampling', category: 'LLM 内部零件',
    plain: '抽签前先砍掉概率很小的候选：Top-k 只留前 k 名；Top-p 从高到低累加，概率凑够 p（如 0.9）就停，只在这些字里抽。',
    chapter: '09',
  },

  // ── 训练与能力 ──
  {
    id: 'pretraining', term: '预训练', en: 'Pre-training', category: '训练与能力',
    plain: '用海量网页、书籍让模型反复练习文字接龙，学到语言规律和世界知识。',
    analogy: '博览群书。',
    chapter: '10',
  },
  {
    id: 'sft', term: '监督微调', en: 'Supervised Fine-Tuning, SFT', category: '训练与能力',
    plain: '用人工写好的“问题 → 好答案”样例继续训练，让模型学会按问答格式回答。',
    analogy: '刷辅导题。',
    chapter: '10',
  },
  {
    id: 'rlhf', term: '人类反馈强化学习', en: 'RLHF', category: '训练与能力',
    plain: '让人给模型的多个回答排好坏，再据此调整模型，让它更有用、更安全、更像个靠谱助手。',
    analogy: '学做人规矩。',
    chapter: '10',
  },
  {
    id: 'hallucination', term: '幻觉', en: 'Hallucination', category: '训练与能力',
    plain: '模型一本正经地说出不存在或错误的内容。根源是它在“接得通顺”，而不是在“查证事实”。',
    chapter: '11',
  },
  {
    id: 'context-window', term: '上下文窗口', en: 'Context Window', category: '训练与能力',
    plain: '模型一次最多能“看到”多少个 Token。超出的部分它就看不见了。',
    analogy: '考试时桌上只能摊开这么多张草稿纸。',
    chapter: '12',
  },
  {
    id: 'billion', term: '7B / 70B', category: '训练与能力',
    plain: 'B 是 Billion（十亿）。7B 就是约 70 亿个参数（旋钮）。',
    chapter: '12',
  },

  {
    id: 'base-model', term: '基座模型', en: 'Base Model', category: '训练与能力',
    plain: '只做完预训练、还没学过问答格式和做人规矩的“毛坯接龙机”：满肚子知识，但只会顺着网页腔调往下续写。',
    chapter: '10',
  },
  {
    id: 'reward-model', term: '奖励模型', en: 'Reward Model', category: '训练与能力',
    plain: '对齐阶段训练出来的“裁判模型”：模仿人类评委的口味，给模型写出的整段回答打好坏分。',
    chapter: '10',
  },
  {
    id: 'alignment', term: '对齐', en: 'Alignment', category: '训练与能力',
    plain: '把模型调教得符合人类的真实意图和安全底线——既答到点子上，又不教坏人、不乱说话。',
    chapter: '10',
  },
  {
    id: 'grounding', term: '有据可依', en: 'Grounding', aliases: ['锚定'], category: '训练与能力',
    plain: '让模型紧扣你给它的真实参考资料作答，而不是单靠旋钮里的模糊印象自由发挥，是防幻觉的核心手段。',
    chapter: '11',
  },
  {
    id: 'quantization', term: '量化', en: 'Quantization', category: '训练与能力',
    plain: '把每个旋钮的小数从高精度的 2 字节压缩到 1 字节甚至 0.5 字节（4-bit），牺牲一丁点精度，让显存占用减半甚至降到四分之一。',
    example: '7B 模型常规约需 14 GB 显存，4-bit 量化后约 3.5~4 GB 就能跑。',
    chapter: '12',
  },
  {
    id: 'kv-cache', term: '键值缓存', en: 'KV Cache', category: '训练与能力',
    plain: '自回归每接一个新字时，把前面所有词已经算好的标签 K 和内容 V 缓存在显存里直接复用，不用每步从头重算——用显存换速度。',
    chapter: '12',
  },
  {
    id: 'moe', term: '混合专家', en: 'Mixture of Experts, MoE', category: '训练与能力',
    plain: '把每层的 FFN 便签墙拆成很多间“专科诊室”，每个词只去最对口的两三间。总旋钮极多（知识面广），但每步实际算的很少（速度快）。',
    chapter: '12',
  },

  // ── 应用 ──
  {
    id: 'prompt', term: '提示词', en: 'Prompt', category: '应用',
    plain: '你喂给模型的那段输入文字，也就是接龙的“开头”。',
    chapter: '13',
  },
  {
    id: 'rag', term: '检索增强生成', en: 'Retrieval-Augmented Generation, RAG', category: '应用',
    plain: '先去资料库里搜出相关段落，塞进提示词里，再让模型回答。闭卷考变开卷考。',
    chapter: '14',
  },
  {
    id: 'tool-calling', term: '工具调用', en: 'Tool Calling', category: '应用',
    plain: '模型输出一段约定格式的文字（比如“调用天气查询，城市=北京”），由外部程序真的去执行，再把结果交回模型。',
    chapter: '15',
  },
  {
    id: 'agent', term: '智能体', en: 'Agent', category: '应用',
    plain: '让模型循环地“想一步 → 调工具做一步 → 看结果 → 再想下一步”，直到完成复杂任务的系统。',
    chapter: '15',
  },
  {
    id: 'system-prompt', term: '系统提示词', en: 'System Prompt', category: '应用',
    plain: 'AI 产品在你的第一句话前面悄悄拼进去的“幕后总设定”（身份、语气、安全规矩、今天的日期）。',
    chapter: '13',
  },
  {
    id: 'few-shot', term: '少样本提示', en: 'Few-shot Prompting', category: '应用',
    plain: '在提示词里先摆两三个“输入 → 理想输出”的样板，让自注意力顺着样板格式继续往下接。',
    chapter: '13',
  },
  {
    id: 'cot', term: '思维链', en: 'Chain-of-Thought, CoT', category: '应用',
    plain: '让模型先把中间推导步骤一步步写出来再给最终答案——相当于拿输出框当外接草稿纸。',
    chapter: '13',
  },
  {
    id: 'chunk', term: '文档切片', en: 'Chunk', category: '应用',
    plain: 'RAG 里先把长文档切成的几百字一小段，方便精准检索，也不会一下子塞爆上下文窗口。',
    chapter: '14',
  },
  {
    id: 'vector-db', term: '向量数据库', en: 'Vector Database', category: '应用',
    plain: '专门存放所有文档切片的特征表（向量）、并能快速算出“哪几段和用户提问的特征表最像”的资料库。',
    chapter: '14',
  },
  {
    id: 'mcp', term: 'MCP 协议', en: 'Model Context Protocol', category: '应用',
    plain: '给大模型连接外部工具和数据源定的一套“统一 USB 插头标准”，工具写一次就能接进各种 AI 软件。',
    chapter: '15',
  },
]

export const GLOSSARY_MAP: Record<string, GlossaryEntry> = Object.fromEntries(
  GLOSSARY.map((g) => [g.id, g]),
)
