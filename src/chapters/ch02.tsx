import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip,
} from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 2 节　猜错了就拧旋钮
 * 因果链：上一节偷看了答案 + 旋钮一多挨个试不可能
 *        → 需要“每次猜错后知道往哪拧、拧多少”
 *        → 训练四步：猜 / 对答案 / 记罚分 / 拧旋钮（梯度下降）
 *        → 学习率决定步子大小；训练完定住旋钮 = 推理
 *        → 接龙机也一样：正确字的概率被一点点拧高
 * ═══════════════════════════════════════════════════════ */

/** 图 2-1：训练循环（以第 1 步的数字为例） */
function TrainingLoop() {
  const box = (x: number, y: number, no: string, title: string, calc: string, color: string) => (
    <g>
      <rect x={x} y={y} width={196} height={70} rx={12} fill="var(--card)" stroke={color} strokeWidth={2.2} />
      <text x={x + 16} y={y + 28} fill={color} fontSize={14} fontWeight={700}>{no} {title}</text>
      <text x={x + 16} y={y + 52} fill="var(--ink-2)" fontSize={13} fontFamily="monospace">{calc}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 560 270" className="mx-auto block w-full max-w-[560px]" role="img" aria-label="训练循环：猜、对答案、记罚分、拧旋钮，再回到猜">
      <defs>
        <marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      {box(20, 20, '①', '猜', '1 × 2 = 2 元', 'var(--brand)')}
      {box(344, 20, '②', '对答案', '误差 = 6 − 2 = 4', 'var(--amber)')}
      {box(344, 180, '③', '记罚分', '4 × 4 = 16', 'var(--rose)')}
      {box(20, 180, '④', '拧旋钮', 'w = 1 + 0.125×4×2 = 2', 'var(--green)')}
      <line x1={222} y1={55} x2={338} y2={55} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr2)" />
      <line x1={442} y1={96} x2={442} y2={174} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr2)" />
      <line x1={338} y1={215} x2={222} y2={215} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr2)" />
      <line x1={118} y1={174} x2={118} y2={96} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr2)" />
      <text x={280} y={130} textAnchor="middle" fill="var(--ink)" fontSize={15} fontWeight={700}>重复成千上万次</text>
      <text x={280} y={152} textAnchor="middle" fill="var(--ink-3)" fontSize={12.5}>每转一圈，旋钮离正确位置更近一点</text>
    </svg>
  )
}

/** 图 2-2：罚分逐步下降（“下山”） */
function LossBars() {
  const data = [16, 4, 1, 0.25, 0.0625]
  const labels = ['16', '4', '1', '0.25', '0.06']
  const H = 150
  return (
    <svg viewBox="0 0 520 230" className="mx-auto block w-full max-w-[520px]" role="img" aria-label="五步训练中罚分从 16 降到 0.06">
      <line x1={50} y1={20 + H} x2={500} y2={20 + H} stroke="var(--line)" strokeWidth={2} />
      <text x={20} y={30} fill="var(--ink-3)" fontSize={12}>罚分</text>
      {data.map((v, i) => {
        const h = Math.max(3, (v / 16) * H)
        const x = 80 + i * 86
        return (
          <g key={i}>
            <rect x={x} y={20 + H - h} width={48} height={h} rx={5} fill="var(--rose)" opacity={0.25 + 0.15 * (4 - i)} />
            <text x={x + 24} y={14 + H - h} textAnchor="middle" fill="var(--ink)" fontSize={13} fontWeight={700}>{labels[i]}</text>
            <text x={x + 24} y={42 + H} textAnchor="middle" fill="var(--ink-2)" fontSize={12.5}>第 {i + 1} 步</text>
            <text x={x + 24} y={60 + H} textAnchor="middle" fill="var(--ink-3)" fontSize={11.5} fontFamily="monospace">w={[1, 2, 2.5, 2.75, 2.875][i]}</text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Chapter02() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="旋钮一多，“挨个试”就试到天荒地老">
        <p>
          上一节我们其实<strong>作弊了</strong>：那三组旋钮是我事先挑好的，C 组（w = 5、b = −50）之所以刚好准，是因为我先偷偷算过。
          真实情况是，一台新机器的旋钮一开始全是随便填的数，没人知道正确位置在哪。
        </p>
        <p>最笨的办法是“挨个试”：每个旋钮都试 100 个位置，把所有组合都对一遍答案，挑最好的。旋钮少的时候还行，旋钮一多就彻底崩溃：</p>
        <DataTable
          no="2-1"
          caption="每个旋钮只试 100 个位置，组合数随旋钮个数爆炸"
          highlightRows={[4]}
          columns={[
            { key: 'n', label: '旋钮个数', align: 'center' },
            { key: 'combo', label: '一共要试的组合' },
            { key: 'time', label: '每秒试 100 万组，需要' },
          ]}
          rows={[
            { n: '1', combo: '100', time: '一眨眼' },
            { n: '2', combo: '100 × 100 = 1 万', time: '一眨眼' },
            { n: '5', combo: '100 亿', time: '约 2.8 小时' },
            { n: '10', combo: '1 后面 20 个 0', time: '约 317 万年' },
            { n: '70 亿（7B 模型）', combo: '1 后面 140 亿个 0', time: '这个数字本身都写不下' },
          ]}
        />
        <p>
          而且挨个试还有一个更根本的毛病：<strong>试完一组，你只知道“这组不好”，却不知道“下一组该往哪边改”</strong>。
          从 w = 1 出发，下一次该试 2 还是 0？是该大胆跳到 100，还是小心挪到 1.1？完全没有方向，只能瞎蒙。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            我们需要的不是“试遍所有位置”，而是一种<strong>每次猜错之后，都能告诉每个旋钮“往哪边拧、拧多少”</strong>的方法。
            有了方向，就能从一个随便的起点出发，一步步走到正确位置。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="先猜，对答案，再往“错得少”的方向挪一小步">
        <OneLiner>
          <strong><Term id="training">训练</Term> = 让模型先猜一次，算出“错了多少”（这个分数叫<Term id="loss">损失</Term>），再让每个旋钮朝“让错误变小”的方向挪一小步；重复成千上万次。</strong>
          训练结束、旋钮定住以后，只猜、不再改旋钮，就叫<Term id="inference">推理</Term>。
        </OneLiner>

        <Analogy
          title="蒙着眼睛下山"
          scene={
            <>
              <p>
                你被蒙上眼睛放在山坡上，任务是走到山谷最低处。你看不见山谷在哪，但你可以<strong>用脚试探</strong>：往前踩一下，感觉地面往下斜，
                就朝那个方向迈一小步；如果往前是上坡，就换个方向。每走一步，重新试探一次。
              </p>
              <p>坡越陡，说明离谷底越远，可以迈得大胆一点；脚下越来越平，说明快到了。一步一步，你就走到了最低处。</p>
            </>
          }
          limit={
            <>
              <p>
                真实的山只有“东南西北”两个方向可以选；模型的“山”有几十亿个方向——<strong>每个旋钮就是一个方向</strong>，要同时决定每个旋钮往哪拧。
              </p>
              <p>
                另外，电脑并不真的“一脚一脚去试”。微积分里有一套现成的方法（叫“求导”，本书不推导），能一次性算出所有旋钮各自该往哪边拧、拧多少。
              </p>
            </>
          }
          ground={
            <>
              <p>
                在电脑里，“山的高度”就是一个叫<strong>损失</strong>的数字，比如 16；“谷底”就是损失最小的那组旋钮；
                “迈一小步”就是执行一行赋值，例如 <code>w = w + 0.125 * error * distance</code>。下面我们一格一格手算。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="手算一遍：旋钮从 1 一步步拧到 3">
        <p>
          为了能心算，我们换一个只有<strong>一个旋钮</strong>的例子：<code>打车费 = w × 公里数</code>。
          背后的真实规律是每公里 3 元，但模型不知道，旋钮 w 从瞎猜的 <strong>1</strong> 开始。练习题只有一道：<strong>打车 2 公里，付了 6 元</strong>。
        </p>

        <h3>第一步：猜 → 对答案 → 记罚分</h3>
        <ul>
          <li><b>猜：</b>按当前旋钮算价格，<code>1 × 2 = 2</code> 元。</li>
          <li><b>对答案：</b>误差 = 正确答案 − 猜测 = <code>6 − 2 = 4</code>。正数说明猜少了，负数说明猜多了。</li>
          <li><b>记罚分：</b>罚分 = 误差 × 误差 = <code>4 × 4 = 16</code>。这个罚分就是“损失”。</li>
        </ul>
        <MathBoost topic="square" title="为什么罚分要用误差的平方？">
          <p>
            两个好处：一是自动去掉负号（猜多 4 元和猜少 4 元一样糟，平方都是 16）；二是<b>大错重罚</b>：差 1 元罚 1 分，差 4 元罚 16 分，
            逼着模型优先改掉离谱的错误。
          </p>
        </MathBoost>

        <h3>第二步：往哪拧？先“试一试”</h3>
        <p>
          最朴素的办法：把 w 往大拧一丁点，看罚分是变大还是变小。w 从 1 拧到 1.1，猜测变成 2.2 元，误差 3.8，罚分 <code>3.8 × 3.8 = 14.44</code>。
          罚分从 16 降到了 14.44，说明<strong>往大拧是对的方向</strong>。
        </p>
        <MathBoost topic="slope" title="变化率：拧一点点，看结果变多少">
          <p>
            旋钮动了 +0.1，罚分变了 −1.56。变化率 = −1.56 ÷ 0.1 = −15.6。<b>负号</b>说明“旋钮变大、罚分变小”；<b>数值大</b>说明坡很陡、离谷底还远。
            文章里说的“梯度”，就是每个旋钮的这个变化率。
          </p>
        </MathBoost>
        <p>
          电脑不会真的每次都去“试一试”，而是用一个由微积分推出来的现成公式。你不用会推导，只要看懂它为什么合理：
        </p>
        <span className="formula">调整量 = 学习率 × 误差 × 输入</span>
        <ul>
          <li><b>误差的正负</b>决定方向：猜少了（正）就往大拧，猜多了（负）就往小拧；</li>
          <li><b>误差的大小</b>决定幅度：差得多就拧得多，差得少就拧得少；</li>
          <li><b>乘以输入</b>：输入越大，这个旋钮对结果的影响越大，该担的“责任”也越大；</li>
          <li><b>学习率</b>是步子大小，由人事先定好，这里取 0.125。</li>
        </ul>

        <h3>第三步：一步一步往下走</h3>
        <p>把“猜 → 对答案 → 记罚分 → 拧旋钮”这四件事反复做，每转一圈就是一步：</p>
        <Figure no="2-1" caption="训练循环：图中是第 1 步的真实数字">
          <TrainingLoop />
        </Figure>
        <DataTable
          no="2-2"
          caption="每一步都用“调整量 = 0.125 × 误差 × 2”拧旋钮"
          columns={[
            { key: 's', label: '第几步', align: 'center' },
            { key: 'w', label: '当前 w', align: 'center' },
            { key: 'g', label: '猜测 w×2', align: 'center' },
            { key: 'e', label: '误差 6−猜测', align: 'center' },
            { key: 'p', label: '罚分', align: 'center' },
            { key: 'a', label: '调整量', align: 'center' },
            { key: 'n', label: '新 w', align: 'center', highlight: true },
          ]}
          rows={[
            { s: '1', w: '1', g: '2', e: '4', p: '16', a: '0.125×4×2 = 1', n: '2' },
            { s: '2', w: '2', g: '4', e: '2', p: '4', a: '0.125×2×2 = 0.5', n: '2.5' },
            { s: '3', w: '2.5', g: '5', e: '1', p: '1', a: '0.125×1×2 = 0.25', n: '2.75' },
            { s: '4', w: '2.75', g: '5.5', e: '0.5', p: '0.25', a: '0.125×0.5×2 = 0.125', n: '2.875' },
            { s: '5', w: '2.875', g: '5.75', e: '0.25', p: '0.0625', a: '0.0625', n: '2.9375' },
          ]}
        />
        <p>
          规律很清楚：<strong>误差每一步都减半</strong>（4 → 2 → 1 → 0.5 → 0.25），旋钮稳稳地靠近 3，罚分像下山一样一路降低。
          离谷底越近，误差越小，步子也自动变小，不会冲过头。
        </p>
        <Figure no="2-2" caption="罚分一步步下降，就是“下山”的样子">
          <LossBars />
        </Figure>

        <h3>步子迈多大：学习率</h3>
        <p>学习率是人定的。同样从 w = 1 出发、同样这道题，换几种学习率看看前三步：</p>
        <DataTable
          no="2-3"
          caption="学习率太小走不动，太大会冲过头"
          highlightRows={[1]}
          columns={[
            { key: 'lr', label: '学习率', align: 'center' },
            { key: 'path', label: 'w 的变化', mono: true },
            { key: 'result', label: '结果' },
          ]}
          rows={[
            { lr: '0.025', path: '1 → 1.2 → 1.38 → 1.542', result: '太小：方向对，但慢吞吞' },
            { lr: '0.125', path: '1 → 2 → 2.5 → 2.75', result: '刚好：稳稳靠近 3' },
            { lr: '0.5', path: '1 → 5 → 1 → 5', result: '太大：每次都冲过头，来回横跳' },
            { lr: '0.75', path: '1 → 7 → −5 → 19', result: '更大：越拧越离谱' },
          ]}
        />
        <p>
          算一格学习率 0.5 的：第 1 步调整量 = 0.5 × 4 × 2 = 4，w 从 1 跳到 5；这下猜成 10 元，误差 −4，
          调整量 = 0.5 × (−4) × 2 = −4，w 又跳回 1。<strong>永远在 1 和 5 之间横跳，到不了 3。</strong>
        </p>

        <h3>训练 vs 推理</h3>
        <DataTable
          no="2-4"
          columns={[
            { key: 'k', label: '', nowrap: true },
            { key: 'train', label: '训练（学习时）' },
            { key: 'infer', label: '推理（使用时）' },
          ]}
          rows={[
            { k: '旋钮', train: '一直在拧', infer: '定住不动' },
            { k: '做什么', train: '猜 → 对答案 → 记罚分 → 拧旋钮', infer: '只猜，没有答案可对' },
            { k: '打车例子', train: '表 2-2 的五步', infer: 'w 定在 3，问“5 公里多少钱”，答 15 元' },
            { k: '大模型', train: 'AI 公司用上万张显卡跑几个月', infer: '你每次和 AI 聊天' },
          ]}
        />

        <h3>回到主线：接龙机怎么“对答案”？</h3>
        <p>
          接龙机也是这样学的。题目来自真实句子“今天天气很好”：遮住最后一个字，题目是
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
          </span>
          ，正确答案是 <TokenChip text="好" tone={4} size="sm" />。模型给每个候选字打一个概率（第 4 节细讲），罚分规则是：
          <strong>正确答案拿到的概率越低，罚得越重</strong>。
        </p>
        <DataTable
          no="2-5"
          caption="训练一步之后，正确答案“好”的概率被拧高了（数字为示意）"
          columns={[
            { key: 'c', label: '候选字', align: 'center' },
            { key: 'before', label: '拧之前', align: 'center' },
            { key: 'after', label: '拧一步之后', align: 'center', highlight: true },
          ]}
          rows={[
            { c: '好（正确答案）', before: '0.20', after: '0.35' },
            { c: '热', before: '0.50', after: '0.40' },
            { c: '冷', before: '0.30', after: '0.25' },
          ]}
        />
        <p>
          训练前，“好”只拿到 0.20，罚分很重；拧完一步，几十亿个旋钮各自微微挪动，“好”升到 0.35，罚分变轻。
          在上万亿字的句子上重复这个过程，模型就越来越会接龙了。<strong>步骤和打车例子一模一样，只是旋钮从 1 个变成了几十亿个。</strong>
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="20 行以内的训练循环">
        <p>
          把题目从 1 道扩到 3 道（1 公里 3 元、2 公里 6 元、4 公里 12 元），学习率取 0.05，把三道题反复刷 3 轮。
          “猜 → 对答案 → 记罚分 → 拧旋钮”四步，就是循环里的 ①②③④ 四行。
        </p>
        <CodeBlock
          title="打车费模型：从 w = 1 训练到 w ≈ 3"
          code={`
distances = [1, 2, 4]                          # 输入：三趟打车的公里数
prices = [3, 6, 12]                            # 正确答案：三趟实际付的钱（模型不知道背后是每公里 3 元）
w = 1.0                                        # 旋钮的初始位置：瞎猜每公里 1 元
learning_rate = 0.05                           # 学习率：每次拧旋钮的步子大小
for round_number in range(1, 4):               # 把三道题从头到尾刷 3 轮
    total_penalty = 0                          # 本轮的罚分总账
    for i in range(len(distances)):            # 逐题处理
        guess = w * distances[i]               # ① 猜：按当前旋钮算出价格
        error = prices[i] - guess              # ② 对答案：正数=猜少了，负数=猜多了
        total_penalty = total_penalty + error * error     # ③ 记罚分：误差的平方
        w = w + learning_rate * error * distances[i]      # ④ 拧旋钮：调整量 = 学习率 × 误差 × 输入
        print("  ", distances[i], "公里：猜", round(guess, 2), "误差", round(error, 2), "→ w 拧到", round(w, 3))  # 打印每一题
    average_penalty = total_penalty / len(distances)      # 本轮平均罚分，也就是“损失”
    print("第", round_number, "轮结束：平均罚分", round(average_penalty, 3))  # 打印这一轮的成绩
print("训练结束，旋钮定住。推理：5 公里 ≈", round(w * 5, 2), "元")   # 推理：只猜，不再拧旋钮
`}
          output={`
   1 公里：猜 1.0 误差 2.0 → w 拧到 1.1
   2 公里：猜 2.2 误差 3.8 → w 拧到 1.48
   4 公里：猜 5.92 误差 6.08 → w 拧到 2.696
第 1 轮结束：平均罚分 18.469
   1 公里：猜 2.7 误差 0.3 → w 拧到 2.711
   2 公里：猜 5.42 误差 0.58 → w 拧到 2.769
   4 公里：猜 11.08 误差 0.92 → w 拧到 2.954
第 2 轮结束：平均罚分 0.427
   1 公里：猜 2.95 误差 0.05 → w 拧到 2.956
   2 公里：猜 5.91 误差 0.09 → w 拧到 2.965
   4 公里：猜 11.86 误差 0.14 → w 拧到 2.993
第 3 轮结束：平均罚分 0.01
训练结束，旋钮定住。推理：5 公里 ≈ 14.96 元
`}
        />
        <p>
          验算第一行：w = 1，猜 1 × 1 = 1 元，误差 3 − 1 = 2，调整量 0.05 × 2 × 1 = 0.1，w 变成 1.1。
          三轮之后平均罚分从 18.469 降到 0.01，w 停在 2.993，几乎就是真实的 3。<strong>没人告诉它“每公里 3 元”，它自己拧出来了。</strong>
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="训练相关的黑话，全是“猜—对—罚—拧”">
        <JargonTable
          rows={[
            { term: '训练 Training', plain: '猜 → 对答案 → 记罚分 → 拧旋钮，反复循环', step: '三 · 图 2-1' },
            { term: '损失 Loss / 损失函数 Loss Function', plain: '罚分，以及“怎么算罚分”的规则', step: '三 · 第一步“记罚分”' },
            { term: '均方误差 MSE', formula: '(1/n) Σ (y − ŷ)²', plain: '误差平方后取平均；y 是正确答案，ŷ（读 y-hat）是模型的猜测', step: '四 · average_penalty' },
            { term: '梯度 Gradient', plain: '每个旋钮的“变化率”：往哪拧罚分会变小、坡有多陡', step: '三 · 第二步“试一试”' },
            { term: '梯度下降 Gradient Descent', formula: 'w ← w − η · ∂L/∂w', plain: '蒙眼下山：沿罚分变小的方向一小步一小步走；公式读作“新旋钮 = 旧旋钮 − 步子 × 坡度”', step: '三 · 表 2-2' },
            { term: '学习率 Learning Rate', formula: 'η（读作 eta）', plain: '每次拧旋钮的步子大小', step: '三 · 表 2-3' },
            { term: '轮次 Epoch', plain: '把全部练习题从头到尾刷一遍', step: '四 · round_number' },
            { term: '反向传播 Backpropagation', plain: '旋钮成千上万时，从输出往回倒推，一次算出每个旋钮该担多少责任的记账方法', step: '三 · 拧旋钮公式的大规模版' },
            { term: '收敛 Convergence', plain: '罚分不再明显下降，旋钮基本停住', step: '三 · 表 2-2 末尾' },
            { term: '推理 Inference', plain: '旋钮定住，只猜不改', step: '三 · 表 2-4' },
            { term: '交叉熵 Cross-Entropy', plain: '接龙时的罚分规则：正确字的概率越低，罚得越重', step: '三 · 表 2-5' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="你能把“训练”讲给别人听吗？">
        <Feynman
          items={[
            {
              q: '如果朋友问你“AI 训练到底在干嘛”，你能用两句话讲清楚吗？',
              answer: (
                <p>
                  训练就是让模型做大量练习题：先猜一个答案，对照正确答案算出“错了多少”，再把内部几十亿个旋钮各自往“错得更少”的方向挪一点点。
                  这样重复几百万、几亿次，旋钮就停在了“对大多数题都猜得很准”的位置。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '训练就是把题库一字不差地背下来。',
                  right: '背是背不下的，也不需要。训练只是把旋钮调到“对大多数题都猜得准”的位置，例子里的规律被压缩进了旋钮。',
                },
              ],
            },
            {
              q: '我和 ChatGPT 聊天的时候，它在“学习”吗？我纠正它一次，它以后就会了吗？',
              answer: (
                <p>
                  不会。聊天属于推理，旋钮是定住的，你说什么都不会改动它。同一段对话里它“记得”你前面说的话，是因为每次回复时，
                  前面的聊天记录都会作为输入一起送进模型（第 12 节细讲）。开一个新对话，它就不记得了。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '我每次和 AI 聊天，它都在实时变聪明。',
                  right: '推理时旋钮不变。AI 公司可能会收集对话，用在下一次训练里，但那是几个月后发布新版本的事。',
                },
              ],
            },
            {
              q: '学习率越大，模型学得越快，所以越大越好，对吗？',
              answer: (
                <p>
                  不对。学习率太大，每一步都迈过头：表 2-3 里学习率 0.5 会让 w 在 1 和 5 之间来回横跳，0.75 更是越拧越离谱。
                  学习率太小又走得太慢。要选一个“能稳稳往下走”的大小。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '梯度下降就是电脑把每个旋钮挨个试一遍。',
                  right: '不是挨个试。电脑用现成的公式（大规模时叫反向传播）一次算出所有旋钮各自该往哪拧、拧多少。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
