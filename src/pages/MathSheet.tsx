import { useEffect, type ReactNode } from 'react'
import { CodeBlock, DataTable } from '../components/content'
import { CHAPTER_MAP } from '../data/curriculum'
import { href, syncCurrentScroll } from '../lib/router'
import { BackToChapter } from '../components/BackToChapter'
import { cv } from '../lib/color'

/**
 * 常驻页：数学小抄
 * 原则：只讲到“本书用得上”的程度；每张卡 = 一句话 + 手算例子 + 一行 Python + 本书哪里用到。
 */
interface MathCard {
  id: string
  title: string
  oneLine: ReactNode
  body: ReactNode
  code?: { code: string; output: string }
  usedIn: string[]
}

const CARDS: MathCard[] = [
  {
    id: 'abs',
    title: '负数与绝对值：只看“差多远”，不看“往哪边差”',
    oneLine: <>绝对值就是把负号去掉。<code>|−2| = 2</code>，<code>|2| = 2</code>。</>,
    body: (
      <p>
        机器猜 50 杯、实际卖 52 杯，<code>50 − 52 = −2</code>；机器猜 54 杯，<code>54 − 52 = 2</code>。
        两次都是“差了 2 杯”，只是方向相反。如果直接把 −2 和 2 加起来，会得到 0，好像“一点都没差”，这显然不对。
        所以统计“差了多少”时，要先去掉负号，只看距离。
      </p>
    ),
    code: {
      code: `
gap_1 = 50 - 52          # 猜少了 2 杯，结果是负数
gap_2 = 54 - 52          # 猜多了 2 杯，结果是正数
print(gap_1, gap_2)      # 直接打印：一负一正
print(abs(gap_1), abs(gap_2))   # 用 abs 去掉负号：都是 2
`,
      output: `
-2 2
2 2
`,
    },
    usedIn: ['01'],
  },
  {
    id: 'average',
    title: '平均数：加起来，再除以个数',
    oneLine: <>平均数 = 所有数加起来 ÷ 有几个数。它回答的问题是：“平均每一次大概是多少？”</>,
    body: (
      <p>
        奶茶机五天分别差了 2、1、1、1、0 杯，总共差 5 杯，除以 5 天，平均每天差 1 杯。
        有了平均数，就能公平比较两组旋钮：不管试了 5 天还是 50 天，都换算成“平均每天差几杯”。
      </p>
    ),
    code: {
      code: `
gaps = [2, 1, 1, 1, 0]          # 五天各差了几杯
total = 0                       # 准备累加
for gap in gaps:                # 逐个加起来
    total = total + gap         # 累加
print(total, total / len(gaps)) # 总和、平均数
`,
      output: `5 1.0`,
    },
    usedIn: ['01', '02'],
  },
  {
    id: 'square',
    title: '平方：自己乘自己，用来“差得越多罚得越狠”',
    oneLine: <>平方就是一个数乘它自己：<code>3² = 3 × 3 = 9</code>。负数的平方也是正数：<code>(−3)² = 9</code>。</>,
    body: (
      <>
        <p>训练时用“误差的平方”当罚分，有两个好处：①自动去掉负号；②大错被放大，逼模型优先改掉离谱的错。</p>
        <DataTable
          columns={[
            { key: 'e', label: '误差', align: 'center' },
            { key: 'a', label: '绝对值罚分', align: 'center' },
            { key: 's', label: '平方罚分', align: 'center', highlight: true },
          ]}
          rows={[
            { e: '1', a: '1', s: '1' },
            { e: '−2', a: '2', s: '4' },
            { e: '4', a: '4', s: '16' },
          ]}
          caption="差 4 倍，平方罚分差 16 倍：大错被重罚"
        />
      </>
    ),
    usedIn: ['02'],
  },
  {
    id: 'slope',
    title: '变化率：旋钮拧一点点，结果变多少',
    oneLine: <>变化率 = 结果变了多少 ÷ 旋钮动了多少。它的<b>正负号告诉方向</b>，<b>大小告诉陡不陡</b>。</>,
    body: (
      <>
        <p>
          第 2 节的打车例子：旋钮 w 从 1 拧到 1.1（动了 0.1），罚分从 16 降到 14.44（变了 −1.56）。
          变化率 = −1.56 ÷ 0.1 = −15.6。<b>负号</b>说明“w 变大，罚分变小”，所以该把 w 往大拧；
          15.6 这么大，说明这里坡很陡，离谷底还远。
        </p>
        <p className="text-[0.92rem] text-ink-3">
          你在别处看到的“导数”“偏导数”“梯度”，核心就是这个思想：把“拧一点点”里的 0.1 想象成无限小。本书不推导它，只用它的结论。
        </p>
      </>
    ),
    usedIn: ['02'],
  },
  {
    id: 'weighted-sum',
    title: '加权求和：先乘“重要程度”，再全部加起来',
    oneLine: <>每个数乘上自己的权重（重要程度），再加在一起。神经网络里 90% 的计算都是它。</>,
    body: (
      <p>
        期末总评 = 平时分 × 0.3 + 考试分 × 0.7。平时 80 分、考试 90 分：<code>80 × 0.3 + 90 × 0.7 = 24 + 63 = 87</code>。
        权重越大，这一项对结果的影响越大；权重是负数，说明这一项越大结果反而越小（比如“热过头”对奶茶销量）。
      </p>
    ),
    code: {
      code: `
scores = [80, 90]           # 两项成绩：平时分、考试分
weights = [0.3, 0.7]        # 各自的权重（重要程度）
total = 0                   # 准备累加
for i in range(len(scores)):        # 逐项处理
    total = total + scores[i] * weights[i]   # 成绩 × 权重，累加
print(total)                # 加权求和的结果
`,
      output: `87.0`,
    },
    usedIn: ['03', '06', '07', '08', '14'],
  },
  {
    id: 'normalize',
    title: '按比例分：每个数 ÷ 总和',
    oneLine: <>把一组正数变成“各占几成”：每个数除以它们的总和。结果都在 0 到 1 之间，并且<b>加起来正好等于 1</b>。</>,
    body: (
      <p>
        三个词的打分是 1、3、1，总和 5，比例就是 0.2、0.6、0.2；如果打分是 0.2、0.6、0.2，总和 1.0，比例还是 0.2、0.6、0.2。
        可见“按比例分”只关心谁多谁少，不关心绝对大小。注意：它要求所有数都是正数，遇到负数就得先想办法变成正数——这正是第 9 节要用“2.718 的几次方”的原因。
      </p>
    ),
    code: {
      code: `
scores = [1, 3, 1]              # 三个打分
total = 0                       # 准备求和
for s in scores:                # 逐个加起来
    total = total + s           # 累加
for s in scores:                # 逐个换算比例
    print(s, "→", s / total)    # 每个数 ÷ 总和
`,
      output: `
1 → 0.2
3 → 0.6
1 → 0.2
`,
    },
    usedIn: ['07', '09'],
  },
  {
    id: 'max0',
    title: 'max(0, x)：负数变 0，正数不变',
    oneLine: <><code>max(a, b)</code> 就是“取两个数里大的那个”。<code>max(0, x)</code> 的效果：x 是负数就得 0，是正数就原样保留。</>,
    body: (
      <p>
        <code>max(0, −10) = 0</code>，<code>max(0, 5) = 5</code>。神经网络里最常用的“筛子”ReLU 就是它。
        画成图是一条折线：左半边贴着 0 躺平，过了 0 点突然拐弯向上——这个“拐弯”就是神经网络能拟合弯曲规律的来源。
      </p>
    ),
    usedIn: ['03', '08'],
  },
  {
    id: 'probability',
    title: '百分比与概率：0.62 就是 62%，全部加起来是 1',
    oneLine: <>概率是 0 到 1 之间的数，表示“有多大可能”。0.62 = 62%。所有可能的结果，概率加起来正好等于 1（100%）。</>,
    body: (
      <p>
        大模型对“今天天气很＿”给出：好 0.62、热 0.15、冷 0.10、其他字合计 0.13。加起来 = 1.00。
        “概率最高”不等于“一定选它”：就像天气预报说降水概率 62%，也有 38% 的可能不下雨。
      </p>
    ),
    code: {
      code: `
probabilities = {"好": 0.62, "热": 0.15, "冷": 0.10, "其他": 0.13}  # 候选字 → 概率
total = 0                              # 准备累加
for char in probabilities:             # 逐个候选字
    total = total + probabilities[char]   # 把概率加起来
print(round(total, 2))                 # 结果应该正好是 1
`,
      output: `1.0`,
    },
    usedIn: ['04', '09', '11', '13'],
  },
  {
    id: 'random',
    title: '按概率抽签：把 0~1 切成一段一段',
    oneLine: <>电脑能生成 0 到 1 之间的随机数。把 0~1 这段长度按概率切成几段，随机数落在哪段，就选哪个。</>,
    body: (
      <p>
        好 0.65、热 0.35：把 0~1 切成“0 到 0.65”和“0.65 到 1”两段。随机数是 0.30，落在第一段，选“好”；是 0.80，落在第二段，选“热”。
        段越长，随机数落进去的机会越大——概率高的字更容易被抽中，但概率低的字也有机会。
      </p>
    ),
    usedIn: ['09'],
  },
  {
    id: 'exponent',
    title: '指数：2.718 的几次方，把任何分数变成正数',
    oneLine: <><code>2.718 ** x</code> 读作“2.718 的 x 次方”。不管 x 是正是负，结果永远大于 0，而且 x 越大涨得越快。</>,
    body: (
      <>
        <p>2.718 是一个特殊的常数，数学里叫 e。第 9 节把“打分”换算成“概率”时会用到它（softmax）。现在只需要记住它的两个性格：</p>
        <DataTable
          columns={[
            { key: 'x', label: 'x（分数）', align: 'center' },
            { key: 'v', label: '2.718 的 x 次方（约）', align: 'center', highlight: true },
          ]}
          rows={[
            { x: '−1', v: '0.37' },
            { x: '0', v: '1' },
            { x: '0.5', v: '1.65' },
            { x: '1', v: '2.72' },
            { x: '1.2', v: '3.32' },
            { x: '1.6', v: '4.95' },
            { x: '2', v: '7.39' },
            { x: '3', v: '20.08' },
          ]}
          caption="负分也变成正数；分数每多 1，结果就乘 2.718（第 9 节会直接查这张表）"
        />
      </>
    ),
    usedIn: ['09'],
  },
  {
    id: 'big-numbers',
    title: '大数：亿、B 和“10 的几次方”',
    oneLine: <>1 万 = 10⁴，1 亿 = 10⁸，1 亿亿 = 10¹⁶。英文的 B（Billion）= 十亿 = 10⁹，所以 7B = 70 亿。</>,
    body: (
      <p>
        10 右上角的小数字，表示“1 后面跟几个 0”。第 1 节算过：3500 个常用字组成 5 个字的开头，有 3500⁵ ≈ 5.25 × 10¹⁷ 种，
        也就是 52.5 亿亿种。读法：5.25 × 10¹⁷ 就是“5.25 后面再挪 17 位”。
      </p>
    ),
    usedIn: ['01', '12'],
  },
  {
    id: 'sigma',
    title: 'Σ 与下标 xᵢ：论文里的“for 循环”',
    oneLine: <>Σ（读作 sigma）= 把一串数全加起来；xᵢ（读作 x i）= 列表 x 里的第 i 个，也就是 Python 的 <code>x[i]</code>。</>,
    body: (
      <p>
        看到 <code>Σ wᵢ·xᵢ</code> 别慌，它就是“把每个 w[i] × x[i] 加起来”，即加权求和。
        论文用符号是为了写得短，Python 用 for 循环是为了写得清楚，说的是同一件事。
      </p>
    ),
    code: {
      code: `
x = [2, 3]                  # 论文里的 x₁, x₂（Python 从 0 开始数）
w = [0.5, 1.0]              # 论文里的 w₁, w₂
total = 0                   # Σ 的起点：从 0 开始加
for i in range(len(x)):     # Σ：对每一个 i
    total = total + w[i] * x[i]   # 把 wᵢ·xᵢ 加进去
print(total)                # 0.5×2 + 1.0×3 = 4.0
`,
      output: `4.0`,
    },
    usedIn: ['03', '06'],
  },
  {
    id: 'vector',
    title: '向量：其实就是“一排数字”',
    oneLine: <>向量 = 一排有顺序的数字，在 Python 里就是一个列表，比如 <code>[0.8, 0.2, 1.0]</code>。“维度”= 这排数字有几个。</>,
    body: (
      <p>
        描述一杯饮料：[甜度 0.8, 温度 0.1, 咖啡因 0.3]，就是一个 3 维向量。大模型给每个词配一个几千维的向量（第 6 节）。
        两个向量“对应位置相乘再相加”叫点积，它能衡量两排数字像不像——本质还是加权求和。
      </p>
    ),
    usedIn: ['06', '07', '14'],
  },
  {
    id: 'bytes',
    title: '字节与 GB：心算模型占多大显存',
    oneLine: <>1 GB 约等于 10 亿字节（<code>10⁹ Bytes</code>），刚好和 <code>1B = 10 亿参数</code> 抵消：<b>几 B × 每个参数几字节 ≈ 几 GB</b>。</>,
    body: (
      <p>
        常规半精度（FP16/BF16）下，每个旋钮是一个占 2 字节的小数，所以 7B 模型光装旋钮就要 <code>7 × 2 = 14 GB</code> 显存；
        如果用 4-bit 量化压到每个旋钮占 0.5 字节，就只要 <code>7 × 0.5 = 3.5 GB</code> 左右。
      </p>
    ),
    usedIn: ['12'],
  },
  {
    id: 'quadratic',
    title: '平方增长：长度翻 10 倍，对比次数翻 100 倍',
    oneLine: <>从 1 加到 n 的公式是 <code>n × (n + 1) ÷ 2</code>，当 n 很大时约等于 <code>n² ÷ 2</code>——n 翻 10 倍，结果翻约 100 倍。</>,
    body: (
      <p>
        在自注意力里，第 1 个词看 1 个词，第 2 个词看 2 个词……第 n 个词看 n 个词。3 个词一共算 <code>1 + 2 + 3 = 6</code> 次；
        30000 个词就要算约 4.5 亿次。这就是上下文窗口不能随便开到无限长的根本原因。
      </p>
    ),
    code: {
      code: `
for n in [3, 30, 300]:              # 词数每次翻 10 倍
    checks = n * (n + 1) // 2       # 1 + 2 + ... + n 的总次数
    print(n, "个词 →", checks, "次") # 看看次数涨得有多快
`,
      output: `
3 个词 → 6 次
30 个词 → 465 次
300 个词 → 45150 次
`,
    },
    usedIn: ['12'],
  },
  {
    id: 'compound-prob',
    title: '概率连乘：单步 90% 靠谱，连走 10 步只剩 35%',
    oneLine: <>几步都做对的概率 = 每一步做对的概率乘起来。步数一多，小误差就会滚成大翻车。</>,
    body: (
      <p>
        一步有 0.9（90%）的把握不出错，连走 2 步全对就是 <code>0.9 × 0.9 = 0.81</code>，连走 10 步全对只剩 <code>0.9¹⁰ ≈ 0.35</code>（35%）。
        所以多步 Agent 必须靠工具校验结果，不能闭着眼一口气连蒙二十步。
      </p>
    ),
    code: {
      code: `
prob = 1.0                          # 起点：还没迈步时 100% 没出错
for step in [1, 2, 5, 10]:          # 看看第 1、2、5、10 步全部走对的概率
    print("连走", step, "步全对 ≈", round(0.9 ** step, 2))  # 0.9 的 step 次方
`,
      output: `
连走 1 步全对 ≈ 0.9
连走 2 步全对 ≈ 0.81
连走 5 步全对 ≈ 0.59
连走 10 步全对 ≈ 0.35
`,
    },
    usedIn: ['11', '15'],
  },
]

export default function MathSheet({ topic, isPop }: { topic?: string; isPop?: boolean }) {
  useEffect(() => {
    if (!topic || isPop) return
    const el = document.getElementById(`m-${topic}`)
    if (el) {
      el.scrollIntoView({ block: 'start' })
      syncCurrentScroll()
      el.classList.add('ring-2', 'ring-violet')
      const t = setTimeout(() => el.classList.remove('ring-2', 'ring-violet'), 1800)
      return () => clearTimeout(t)
    }
  }, [topic, isPop])

  return (
    <article>
      <header>
        <div className="text-sm text-ink-3">常驻页 · 随用随查</div>
        <h1 className="mt-2 font-serif text-[2.05rem] font-bold text-ink">数学小抄</h1>
        <p className="mt-2 text-[1.05rem] leading-relaxed text-ink-2">
          全书用到的数学，都在这 {CARDS.length} 张卡片里。每张只讲到“本书用得上”的程度。
        </p>
      </header>

      <div style={cv('var(--violet)')} className="c-tint mt-7 rounded-2xl border px-6 py-5 text-[0.97rem] leading-[1.9] text-ink-2">
        <div className="c-text mb-1 font-bold">要不要先把高数、线代补一遍再来？不用。</div>
        <p>
          这本书刻意把数学压到了<b className="text-ink">“小学四则运算 + 几个新名词”</b>：乘法、加法、平均、平方、百分比就够了。
          高数里的求导、线代里的矩阵乘法，在本书里都会被拆成 for 循环里的乘一乘、加一加。
          建议的用法是<b className="text-ink">“遇到再查”</b>：正文里出现紫色的「🧮 数学补给」小框时，顺手点过来看对应卡片；
          不要一口气背完这一页。
        </p>
      </div>

      <nav className="mt-6 flex flex-wrap gap-1.5">
        {CARDS.map((c) => (
          <a key={c.id} href={href.math(c.id)} className="rounded-full border border-line bg-card px-3 py-0.5 text-[0.82rem] text-ink-2 hover:border-violet hover:text-violet">
            {c.title.split('：')[0]}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-6">
        {CARDS.map((c, i) => (
          <section key={c.id} id={`m-${c.id}`} className="scroll-mt-24 rounded-2xl border border-line bg-card px-6 py-5 transition-shadow">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-sm text-violet">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="font-serif text-[1.2rem] font-bold leading-snug text-ink">{c.title}</h2>
            </div>
            <div className="book mt-3 text-[0.97rem]">
              <p className="rounded-lg bg-paper-2 px-4 py-2.5 !text-left">{c.oneLine}</p>
              <div className="mt-3">{c.body}</div>
              {c.code && <CodeBlock title="一行行看懂" code={c.code.code} output={c.code.output} />}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2.5 text-xs text-ink-3">
              <span>本书哪里用到：</span>
              {c.usedIn.map((id) => (
                <a key={id} href={href.chapter(id)} className="text-violet hover:underline">
                  第 {CHAPTER_MAP[id].num} 节 {CHAPTER_MAP[id].short}
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
      <BackToChapter />
    </article>
  )
}
