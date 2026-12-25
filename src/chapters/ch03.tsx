import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, StepFlow, Term,
} from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 3 节　什么是神经网络
 * 因果链：直线骨架画不出“先升后降” → 训练再努力也只能躺平成 70 杯
 *        → 很多个“乘加 + 负数变 0”的小评委，拼出会拐弯的折线
 *        → 手算 5 个气温全中；去掉筛子又退化成直线
 *        → 并排成层、层层叠起 = 神经网络；数一数旋钮
 * ═══════════════════════════════════════════════════════ */

const DATA: [number, number][] = [
  [20, 50],
  [25, 75],
  [30, 100],
  [35, 75],
  [40, 50],
]
const X = (t: number) => 60 + ((t - 18) / 24) * 440
const Y = (c: number) => 220 - ((c - 30) / 80) * 190

/** 图 3-1：先升后降的销量；直线骨架 vs 神经网络折线 */
function SalesChart({ showNet }: { showNet?: boolean }) {
  const net: [number, number][] = [
    [18, 50],
    [20, 50],
    [30, 100],
    [40, 50],
    [42, 40],
  ]
  return (
    <svg viewBox="0 0 540 270" className="mx-auto block w-full max-w-[540px]" role="img" aria-label="气温与销量：先升后降">
      {/* 坐标轴 */}
      <line x1={60} y1={230} x2={510} y2={230} stroke="var(--line)" strokeWidth={2} />
      <line x1={60} y1={20} x2={60} y2={230} stroke="var(--line)" strokeWidth={2} />
      {[20, 25, 30, 35, 40].map((t) => (
        <text key={t} x={X(t)} y={250} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>{t}°C</text>
      ))}
      {[50, 75, 100].map((c) => (
        <g key={c}>
          <line x1={60} y1={Y(c)} x2={510} y2={Y(c)} stroke="var(--line)" strokeDasharray="2 4" />
          <text x={50} y={Y(c) + 4} textAnchor="end" fill="var(--ink-3)" fontSize={12}>{c}</text>
        </g>
      ))}
      <text x={66} y={34} fill="var(--ink-3)" fontSize={12}>杯数</text>
      {/* 最好的直线：y = 70 */}
      <line x1={X(18)} y1={Y(70)} x2={X(42)} y2={Y(70)} stroke="var(--rose)" strokeWidth={2.5} strokeDasharray="7 5" />
      {showNet && (
        <polyline points={net.map(([t, c]) => `${X(t)},${Y(c)}`).join(' ')} fill="none" stroke="var(--brand)" strokeWidth={3} strokeLinejoin="round" />
      )}
      {/* 图例放在绘图区外（右上角），避免压住数据点和折线 */}
      <g>
        <line x1={showNet ? 150 : 300} y1={12} x2={showNet ? 172 : 322} y2={12} stroke="var(--rose)" strokeWidth={2.5} strokeDasharray="6 4" />
        <text x={showNet ? 177 : 327} y={16} fill="var(--rose)" fontSize={12} fontWeight={700}>直线骨架：最好只能拧到 70 杯</text>
        {showNet && (
          <>
            <line x1={360} y1={12} x2={382} y2={12} stroke="var(--brand)" strokeWidth={3} />
            <text x={387} y={16} fill="var(--brand)" fontSize={12} fontWeight={700}>神经网络：会拐弯的折线</text>
          </>
        )}
      </g>
      {DATA.map(([t, c]) => (
        <circle key={t} cx={X(t)} cy={Y(c)} r={6} fill="var(--card)" stroke="var(--ink)" strokeWidth={2.5} />
      ))}
    </svg>
  )
}

/** 图 3-2：最小的神经网络：1 个输入 → 2 个评委 → 1 个店长 */
function TinyNetwork() {
  const neuron = (x: number, y: number, title: string, calc: string, color: string) => (
    <g>
      <rect x={x - 82} y={y - 36} width={164} height={72} rx={14} fill="var(--card)" stroke={color} strokeWidth={2.4} />
      <text x={x} y={y - 12} textAnchor="middle" fill={color} fontSize={14} fontWeight={700}>{title}</text>
      <text x={x} y={y + 10} textAnchor="middle" fill="var(--ink)" fontSize={13} fontFamily="monospace">{calc}</text>
      <text x={x} y={y + 28} textAnchor="middle" fill="var(--ink-3)" fontSize={11.5}>再过筛子：负数变 0</text>
    </g>
  )
  const edge = (x1: number, y1: number, x2: number, y2: number, label: string, lx: number, ly: number) => (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr3)" />
      <rect x={lx - 26} y={ly - 12} width={52} height={22} rx={6} fill="var(--paper-2)" stroke="var(--line)" />
      <text x={lx} y={ly + 4} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontFamily="monospace" fontWeight={700}>{label}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 640 280" className="mx-auto block w-full max-w-[640px]" role="img" aria-label="输入气温，经过评委 A 和评委 B，再由店长汇总输出杯数">
      <defs>
        <marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      <text x={70} y={22} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>输入层</text>
      <text x={320} y={22} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>隐藏层（2 个神经元）</text>
      <text x={560} y={22} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>输出层</text>
      <circle cx={70} cy={145} r={38} fill="var(--card)" stroke="var(--ink-2)" strokeWidth={2.4} />
      <text x={70} y={141} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={700}>气温</text>
      <text x={70} y={160} textAnchor="middle" fill="var(--ink-3)" fontSize={12} fontFamily="monospace">t</text>
      {neuron(320, 78, '评委 A：够热吗？', 't × 1 − 20', 'var(--amber)')}
      {neuron(320, 212, '评委 B：热过头了吗？', 't × 1 − 30', 'var(--violet)')}
      <rect x={490} y={105} width={140} height={80} rx={14} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth={2.4} />
      <text x={560} y={130} textAnchor="middle" fill="var(--brand)" fontSize={14} fontWeight={700}>店长汇总</text>
      <text x={560} y={152} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontFamily="monospace">50 + 5A − 10B</text>
      <text x={560} y={172} textAnchor="middle" fill="var(--ink-3)" fontSize={11.5}>= 预测杯数</text>
      {edge(106, 132, 234, 88, '×1', 168, 104)}
      {edge(106, 158, 234, 202, '×1', 168, 186)}
      {edge(404, 88, 486, 130, '×5', 446, 102)}
      {edge(404, 202, 486, 162, '×(−10)', 446, 190)}
    </svg>
  )
}

export default function Chapter03() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="一条直线，画不出“热过头就没人买”">
        <p>
          前两节的奶茶机器只有一种骨架：<code>杯数 = w × 气温 + b</code>。不管旋钮怎么拧，它画出来<strong>永远是一条直线</strong>：
          w 是正数就一直往上涨，是负数就一直往下跌。
        </p>
        <p>可现实没那么听话。老板翻出夏天的账本，发现了一个“倒 V”：</p>
        <DataTable
          no="3-1"
          caption="30 度最好卖，再热大家就不愿出门了"
          columns={[
            { key: 't', label: '气温', align: 'center' },
            { key: 'c', label: '实际卖出', align: 'center' },
          ]}
          rows={[
            { t: '20°C', c: '50 杯' },
            { t: '25°C', c: '75 杯' },
            { t: '30°C', c: '100 杯' },
            { t: '35°C', c: '75 杯' },
            { t: '40°C', c: '50 杯' },
          ]}
        />
        <p>
          用上一节的训练方法去拧 w 和 b，最好也只能拧到 w = 0、b = 70：一条<strong>躺平的直线</strong>，每天都猜 70 杯。
          30 度那天差了 30 杯，平均每天差 16 杯。
        </p>
        <Figure no="3-1" caption="圆点是真实销量，红色虚线是直线骨架能拧到的最好结果">
          <SalesChart />
        </Figure>
        <Callout kind="problem" title="卡点总结">
          <p>
            这不是训练不够努力，而是<strong>骨架本身太死板</strong>：直线骨架天生没有“拐弯”的能力。
            语言里的规律比这弯得多：“天气很”后面接“好”，但前面出现“台风”就该接“差”，“台风过去了”又变回“好”。
            这种“如果……并且……”的组合，一条直线根本表达不了。我们需要一种能拼出任意形状的骨架。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="很多个“会拐一次弯的小算式”，并排摆、层层叠">
        <OneLiner>
          <strong>
            神经网络 = 把很多个“乘一乘、加一加、再过一道‘负数变 0’筛子”的小单元（叫<Term id="neuron">神经元</Term>）并排摆开、一层层叠起来的机器。
          </strong>
          每个小单元只会画一条“拐一次弯”的折线，很多条拼在一起，就能拼出几乎任意形状的规律。
        </OneLiner>

        <Analogy
          title="请几个小评委打分，店长汇总"
          scene={
            <>
              <p>老板请了两个小评委帮忙判断销量：</p>
              <ul>
                <li><b>评委 A 只关心“够不够热”</b>：超过 20 度，每多 1 度就举高 1 分；不到 20 度就不吭声（0 分）。</li>
                <li><b>评委 B 只关心“是不是热过头”</b>：超过 30 度才开始举分，每多 1 度举高 1 分。</li>
              </ul>
              <p>店长按经验汇总：先算基础 50 杯；A 的分是好消息，每分 +5 杯；B 的分是坏消息，每分 −10 杯。</p>
            </>
          }
          limit={
            <>
              <p>
                真实网络里，<strong>没有人给神经元分配“你负责看热不热”</strong>。每个神经元关心什么，是训练时拧旋钮拧出来的，
                大多数神经元在“看”什么，人类也说不清。
              </p>
              <p>而且真实网络的一层可能有上万个“评委”，每个评委同时盯着几千个输入，再叠几十层。</p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，一个“评委”就是三步算术：<code>评委A = 筛子(气温 × 1 − 20)</code>。其中 1 和 −20 是它自己的两个旋钮（权重和偏置），
                “筛子”就是一个 if：算出来是负数就改成 0。店长 <code>50 + 5 × A − 10 × B</code> 又是三个旋钮。整台机器一共 7 个旋钮。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="把 5 个气温送进网络，逐格算一遍">
        <h3>先看结构</h3>
        <Figure no="3-2" caption="一个最小的神经网络：1 个输入 → 2 个神经元 → 1 个输出。连线上的数字是权重（旋钮）">
          <TinyNetwork />
        </Figure>
        <p>
          每个神经元做的事完全一样：把输入乘上连线上的权重，加上自己的偏置（这一步叫<Term id="weighted-sum">加权求和</Term>），
          再过一道“负数变 0”的筛子。这道筛子的专业名叫<Term id="activation">激活函数</Term>，这种“负数变 0”的版本叫 <Term id="relu">ReLU</Term>。
        </p>
        <MathBoost topic="weighted-sum" title="加权求和：先乘重要程度，再加起来">
          <p>
            期末总评 = 平时分 × 0.3 + 考试分 × 0.7 就是加权求和。神经元只有一个输入时最简单：<code>气温 × 1 + (−20)</code>；
            输入有几千个时，就是几千个“输入 × 权重”全部加起来，再加偏置。
          </p>
        </MathBoost>

        <h3>逐格手算</h3>
        <p>把 5 个气温挨个送进去。重点看评委 B 那两列：30 度以下，它算出来是负数，过筛子后变成 0，也就是“不吭声”。</p>
        <DataTable
          no="3-2"
          caption="每一行都可以心算：加权求和 → 过筛子 → 店长汇总"
          columns={[
            { key: 't', label: '气温 t', align: 'center' },
            { key: 'as', label: 'A 求和 t−20', align: 'center' },
            { key: 'a', label: 'A 过筛子', align: 'center' },
            { key: 'bs', label: 'B 求和 t−30', align: 'center' },
            { key: 'b', label: 'B 过筛子', align: 'center' },
            { key: 'out', label: '店长 50+5A−10B', align: 'center', highlight: true },
            { key: 'real', label: '实际', align: 'center' },
          ]}
          rows={[
            { t: '20', as: '0', a: '0', bs: '−10', b: '0', out: '50', real: '50 ✅' },
            { t: '25', as: '5', a: '5', bs: '−5', b: '0', out: '50+25 = 75', real: '75 ✅' },
            { t: '30', as: '10', a: '10', bs: '0', b: '0', out: '50+50 = 100', real: '100 ✅' },
            { t: '35', as: '15', a: '15', bs: '5', b: '5', out: '50+75−50 = 75', real: '75 ✅' },
            { t: '40', as: '20', a: '20', bs: '10', b: '10', out: '50+100−100 = 50', real: '50 ✅' },
          ]}
        />
        <p>
          <strong>五天全中。</strong>30 度以前，只有评委 A 在“说话”，销量一路往上；过了 30 度，评委 B 开口了，而且它的权重是 −10，
          比 A 的 +5 更狠，于是销量掉头往下。两条各拐一次弯的折线，合起来拼出了倒 V。
        </p>
        <Figure no="3-3" caption="蓝色折线是神经网络的预测：穿过了每一个点">
          <SalesChart showNet />
        </Figure>

        <h3>为什么非要那道“筛子”？</h3>
        <p>做个实验：把两个评委的筛子都拿掉，负数照样参与汇总，会怎样？</p>
        <DataTable
          no="3-3"
          caption="去掉筛子：变回了一条直线（250 − 5 × 气温）"
          columns={[
            { key: 't', label: '气温', align: 'center' },
            { key: 'a', label: 'A = t−20', align: 'center' },
            { key: 'b', label: 'B = t−30（不再变 0）', align: 'center' },
            { key: 'out', label: '50+5A−10B', align: 'center', highlight: true },
            { key: 'real', label: '实际', align: 'center' },
          ]}
          rows={[
            { t: '20', a: '0', b: '−10', out: '50+0+100 = 150', real: '50 ❌' },
            { t: '25', a: '5', b: '−5', out: '50+25+50 = 125', real: '75 ❌' },
            { t: '30', a: '10', b: '0', out: '100', real: '100' },
            { t: '35', a: '15', b: '5', out: '75', real: '75' },
            { t: '40', a: '20', b: '10', out: '50', real: '50' },
          ]}
        />
        <p>
          结果每升 5 度就少 25 杯，又成了一条直线。原因是：<strong>“乘一乘、加一加”再“乘一乘、加一加”，结果还是“乘一乘、加一加”</strong>，
          叠多少层都等于一个直线骨架。正是筛子让某些评委在某些时候“闭嘴”，网络才有了拐弯的能力。
        </p>
        <MathBoost topic="max0" title="max(0, x)：筛子的数学写法">
          <p>
            max(a, b) 就是“取两个数里大的那个”。max(0, −10) = 0，max(0, 5) = 5。所以 ReLU 写成 max(0, x)，画出来是一条在 0 点拐弯的折线。
          </p>
        </MathBoost>

        <h3>叠起来：层</h3>
        <p>
          刚才的网络有三列：输入（气温）、中间两个评委、输出（店长）。并排干活的一组神经元叫一<Term id="layer">层</Term>，
          中间那层从外面看不到，叫“隐藏层”。评委越多，能拐的弯就越多；再加一层，第二层的评委看的是第一层评委的打分，
          就能组合出“如果够热、并且不是周末……”这类更复杂的判断。
        </p>
        <Figure no="3-4" caption="层数很多的神经网络，就是“深度学习”名字的来历">
          <StepFlow
            steps={[
              { label: '输入', sub: '一排数字' },
              { label: '第 1 层', sub: '很多个评委', color: 'var(--amber)' },
              { label: '第 2 层', sub: '看第 1 层的打分', color: 'var(--violet)' },
              { label: '……', sub: '几十层', dashed: true },
              { label: '输出', sub: '一排数字', color: 'var(--brand)' },
            ]}
          />
        </Figure>

        <h3>数一数旋钮</h3>
        <DataTable
          no="3-4"
          columns={[
            { key: 'part', label: '部件' },
            { key: 'knobs', label: '旋钮' },
            { key: 'n', label: '个数', align: 'center' },
          ]}
          rows={[
            { part: '评委 A', knobs: '权重 1、偏置 −20', n: '2' },
            { part: '评委 B', knobs: '权重 1、偏置 −30', n: '2' },
            { part: '店长', knobs: '权重 5、权重 −10、偏置 50', n: '3' },
            { part: '合计', knobs: '', n: '7' },
          ]}
          highlightRows={[3]}
        />
        <p>
          这 7 个旋钮是我为了讲解手动设好的。真实情况下，它们一开始都是随便填的数，由第 2 节的训练方法一点点拧到位。
          放大到大模型：一层可能有上万个神经元，每个盯着几千个输入，光一层就有几千万个旋钮，叠几十层就到了几十亿。
          而大模型流水线里的第 ⑤ 站“知识加工”，内部正是这样一个网络（第 8 节细讲）。
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="两个函数，搭出一个会拐弯的网络">
        <p>
          <code>relu</code> 是筛子，<code>neuron</code> 是一个神经元。代码最后一行顺便算了“去掉筛子会怎样”，让你直接对比表 3-2 和表 3-3。
        </p>
        <CodeBlock
          title="最小神经网络：2 个评委 + 1 个店长"
          code={`
def relu(number):                              # 筛子：负数一律变成 0，正数原样放行
    if number < 0:                             # 如果算出来是负数
        return 0                               #   就当作 0（这个评委“不吭声”）
    return number                              # 否则原样返回
def neuron(inputs, weights, bias):             # 一个神经元 = 乘一乘、加一加、过筛子
    total = bias                               # 先放进偏置（整体往上/下挪的旋钮）
    for i in range(len(inputs)):               # 逐个处理每个输入
        total = total + inputs[i] * weights[i] # 输入 × 对应权重，累加起来（加权求和）
    return relu(total)                         # 最后过一道筛子
temperatures = [20, 25, 30, 35, 40]            # 要预测的五个气温
for t in temperatures:                         # 逐个气温送进网络
    judge_a = neuron([t], [1], -20)            # 评委 A：“够热了吗？”只看超过 20 度的部分
    judge_b = neuron([t], [1], -30)            # 评委 B：“热过头了吗？”只看超过 30 度的部分
    cups = 50 + 5 * judge_a - 10 * judge_b     # 店长汇总：基础 50 杯，A 每分 +5，B 每分 −10
    no_sieve = 50 + 5 * (t - 20) - 10 * (t - 30)   # 对照组：如果两个评委都不过筛子
    print(t, "度 → A =", judge_a, " B =", judge_b, " 预测", cups, "杯 | 去掉筛子会猜", no_sieve)  # 打印中间结果
`}
          output={`
20 度 → A = 0  B = 0  预测 50 杯 | 去掉筛子会猜 150
25 度 → A = 5  B = 0  预测 75 杯 | 去掉筛子会猜 125
30 度 → A = 10  B = 0  预测 100 杯 | 去掉筛子会猜 100
35 度 → A = 15  B = 5  预测 75 杯 | 去掉筛子会猜 75
40 度 → A = 20  B = 10  预测 50 杯 | 去掉筛子会猜 50
`}
        />
        <p>
          <code>neuron</code> 函数写成了“接收一串输入”的通用样子：现在只传了一个气温 <code>[t]</code>，
          换成几千个输入，这几行代码一个字都不用改。大模型里几十亿次的计算，本质就是成批地调用这样的函数。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="神经网络的黑话，全是“评委打分”">
        <JargonTable
          rows={[
            { term: '神经元 Neuron / 单元 Unit', plain: '一个小评委：乘一乘、加一加、过筛子', step: '三 · 评委 A、B' },
            { term: '加权求和 Weighted Sum', formula: 'w₁x₁ + w₂x₂ + … + b', plain: '每个输入乘自己的权重，加起来，再加偏置', step: '三 · 表 3-2 “求和”列' },
            { term: '激活函数 Activation Function', plain: '筛子', step: '三 · 表 3-2 “过筛子”列' },
            { term: 'ReLU', formula: 'max(0, x)', plain: '负数变 0，正数不变', step: '四 · relu()' },
            { term: '非线性 Nonlinear', plain: '会拐弯，不是一条直线', step: '三 · 图 3-3 折线' },
            { term: '层 Layer / 隐藏层 Hidden Layer', plain: '并排干活的一组神经元；夹在输入和输出中间的叫隐藏层', step: '三 · 图 3-2 中间一列' },
            { term: '全连接层 / MLP / 前馈网络', plain: '每个神经元都看前一层的全部输出，一层层往前传', step: '三 · 图 3-4' },
            { term: '深度学习 Deep Learning', plain: '层数很多（“深”）的神经网络', step: '三 · 图 3-4' },
            { term: '万能近似定理 Universal Approximation', plain: '神经元足够多，折线就能拼出几乎任何形状', step: '二 · 一句话讲透' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="神经网络，其实只是很多次小学算术">
        <Feynman
          items={[
            {
              q: '如果有人问你“一个神经元到底在算什么”，你能用两句话讲清楚吗？',
              answer: (
                <p>
                  一个神经元只做三步算术：把每个输入乘上各自的权重，全部加起来再加一个偏置，最后过一道“负数变 0”的筛子。
                  权重和偏置就是它的旋钮，由训练拧出来。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '神经网络是在模拟人脑，神经元就是电脑里的脑细胞。',
                  right: '名字是从脑科学借来的灵感，本质就是“乘、加、筛”三步算术，和真实脑细胞的工作方式差别很大。',
                },
              ],
            },
            {
              q: '为什么一定要有激活函数（筛子）？不要它会怎样？',
              answer: (
                <p>
                  不要筛子，“乘加”叠“乘加”还是“乘加”，叠多少层都等于一条直线，表 3-3 里的结果就退化成了 250 − 5 × 气温。
                  筛子让一些神经元在某些情况下输出 0，网络才能拐弯，拼出先升后降这类形状。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '激活函数是用来把数字变小、变整齐的。',
                  right: '它最核心的作用是让网络“会拐弯”（非线性）。没有它，再深的网络也只是一条直线。',
                },
              ],
            },
            {
              q: '神经网络是不是层数越多、神经元越多，就越聪明？',
              answer: (
                <p>
                  更多的神经元和层数，意味着能表达更复杂的规律，但不会自动变聪明：旋钮越多，需要的训练数据越多，训练和运行也越贵。
                  旋钮多、数据少，模型反而容易“死记硬背”练习题，遇到新题就不会。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '网络里的 7 个旋钮是人一个个设计出来的。',
                  right: '本节为了讲解手动设了旋钮，真实网络的旋钮全部由训练（第 2 节）自动拧出来，人只决定骨架长什么样。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
