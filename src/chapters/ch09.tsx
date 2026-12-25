import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip, VectorTable,
} from '../components/content'
import { href } from '../lib/router'

/* ═══════════════════════════════════════════════════════
 * 第 9 节　从打分到开口说话：概率与随机性
 * 因果链：流水线吐出的是一排数字 + 总挑第一名会千篇一律
 *        → 打分（和每个候选字的输出表做点积）→ softmax 变概率 → 按概率抽签
 *        → 主线：好 3.0 / 热 1.6 / 冷 1.2 / 不 0.5 / 差 0.0 → 好 0.648 …
 *        → ×0.95 正好对上第 4 节图 4-1 的 0.62 / 0.15 / 0.10 / 0.05 / 0.03
 *        → 温度、Top-p；全程回放第二篇
 * 数字承接第 8 节：“很” = [0.6, 0.32, 0, 1.2, 2.0, 0.8]
 * ═══════════════════════════════════════════════════════ */

const CANDS: { ch: string; p: number; color: string }[] = [
  { ch: '好', p: 0.648, color: 'var(--tk-4)' },
  { ch: '热', p: 0.16, color: 'var(--amber)' },
  { ch: '冷', p: 0.107, color: 'var(--st-ffn)' },
  { ch: '不', p: 0.053, color: 'var(--violet)' },
  { ch: '差', p: 0.032, color: 'var(--slate)' },
]

/** 图 9-2：把 0~1 按概率切段，随机数落在哪段就选哪个字 */
function LotteryLine() {
  const draws: [number, string][] = [
    [0.3, '好'],
    [0.7, '热'],
    [0.85, '冷'],
    [0.95, '不'],
  ]
  let start = 0
  return (
    <div className="mx-auto max-w-xl">
      <div className="relative pb-14 pt-2">
        <div className="flex h-11 overflow-hidden rounded-lg border border-line">
          {CANDS.map((c) => {
            const el = (
              <div
                key={c.ch}
                className="flex items-center justify-center border-r border-card text-[0.85rem] font-bold last:border-r-0"
                style={{ width: `${c.p * 100}%`, background: `color-mix(in srgb, ${c.color} 30%, var(--card))`, color: 'var(--ink)' }}
                title={`${c.ch}：${start.toFixed(3)} ~ ${(start + c.p).toFixed(3)}`}
              >
                {c.p > 0.04 ? c.ch : ''}
              </div>
            )
            start += c.p
            return el
          })}
        </div>
        {draws.map(([x, ch]) => (
          <div key={x} className="absolute top-[3.1rem] -translate-x-1/2 text-center" style={{ left: `${x * 100}%` }}>
            <div className="mx-auto h-3 w-px bg-ink" />
            <div className="font-mono text-[0.72rem] text-ink-2">{x.toFixed(2)}</div>
            <div className="text-[0.72rem] font-bold text-ink">→{ch}</div>
          </div>
        ))}
        <div className="absolute left-0 top-[3.1rem] font-mono text-[0.7rem] text-ink-3">0</div>
        <div className="absolute right-0 top-[3.1rem] font-mono text-[0.7rem] text-ink-3">1</div>
      </div>
    </div>
  )
}

/** 图 9-3：选中不同的字，后面的回答就走上不同的路 */
function Branches() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex shrink-0 gap-1">
        <TokenChip text="今天" tone={1} size="sm" />
        <TokenChip text="天气" tone={2} size="sm" />
        <TokenChip text="很" tone={3} size="sm" />
      </div>
      <div className="flex-1 space-y-2 text-[0.9rem]">
        {[
          ['好', '0.648', '，适合出去走走。', 'var(--tk-4)'],
          ['热', '0.160', '，记得多喝水。', 'var(--amber)'],
          ['冷', '0.107', '，出门多穿点。', 'var(--st-ffn)'],
        ].map(([ch, p, rest, color]) => (
          <div key={ch} className="flex items-center gap-2">
            <span className="text-ink-3">→</span>
            <span className="rounded-md border px-2 font-bold text-ink" style={{ borderColor: color, background: `color-mix(in srgb, ${color} 14%, var(--card))` }}>
              {ch}
            </span>
            <span className="font-mono text-[0.75rem] text-ink-3">{p}</span>
            <span className="text-ink-2">{rest}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Chapter09() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="流水线吐出的是一排数字，不是一个字">
        <p>
          走完几十层 Transformer，“很”带着
          <span className="mx-1 inline-flex align-middle"><TokenChip text="很" tone={3} size="sm" /></span>
          <code>[0.6, 0.32, 0.0, 1.2, 2.0, 0.8]</code> 来到了最后一站。这排数字里藏着“后面多半是好评、也可能聊冷热”的信息，
          可它终究只是一排数字。词表里有几万个候选 Token，到底该说哪一个？这里有两个问题要解决。
        </p>
        <p>
          <b>问题一：怎么从一排数字，变成几万个候选字各自的可能性？</b>
          我们需要给每个候选字打一个分，再把分数换成第 4 节那样加起来等于 1 的概率。
        </p>
        <p>
          <b>问题二：有了概率，就每次都挑第一名吗？</b>看看这样做的后果：
        </p>
        <DataTable
          no="9-1"
          caption="如果永远只挑概率最高的字"
          columns={[
            { key: 'case', label: '场景', nowrap: true },
            { key: 'what', label: '会发生什么' },
          ]}
          rows={[
            { case: '同一个问题问 3 次', what: '3 次回答一字不差。让它“再写一个版本”，写出来还是同一个' },
            { case: '写故事、起名字', what: '永远是最常见、最平庸的那个选择，毫无新意' },
            { case: '写长文', what: '容易掉进“最顺的循环”：“很好很好很好……”，一直重复停不下来' },
          ]}
        />
        <Callout kind="problem" title="卡点总结">
          <p>
            第 ⑥ 站要做三件事：<strong>给几万个候选字打分</strong>、<strong>把分数换成概率</strong>、<strong>按概率挑一个字</strong>。
            而且“挑”的方式最好可调：需要稳定时就保守一点，需要创意时就放开一点。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="打分、换算成概率、按概率抽签">
        <OneLiner>
          <strong>
            第 ⑥ 站 = 拿最终的特征表，和词表里每个字的“输出表”做点积，得到每个字的<Term id="logits">分数</Term>；用 <Term id="softmax">Softmax</Term> 把分数换算成加起来等于 1 的概率；
            再按概率<Term id="sampling">抽签</Term>，选出一个字说出口。
          </strong>
          <Term id="temperature">温度</Term>这个旋钮，控制抽签时有多“敢冒险”。
        </OneLiner>

        <Analogy
          title="转抽奖转盘"
          scene={
            <>
              <p>
                商场抽奖的转盘上，每个奖品占一块扇形，扇形越大越容易被指针停到。把候选字画到转盘上：“好”占六成多，“热”占一成多，
                “冷”“不”“差”各占一小块。转一下，指针停在哪块，就说哪个字。
              </p>
              <p>大多数时候会停在“好”，偶尔停在“热”或“冷”。这就是同一个问题问两次，回答不太一样的原因。</p>
            </>
          }
          limit={
            <>
              <p>
                真实的转盘有<strong>几万到十几万块</strong>扇形，大多数小到几乎看不见。产品里通常还会先把这些极小的扇形砍掉（Top-p），
                不让几万个字都有机会，以免偶尔抽出一个莫名其妙的字。
              </p>
              <p>另外，商场转盘的扇形是固定的；接龙机的转盘每接一个字都要重新画一次，因为前文变了，概率也就变了。</p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，“转盘”就是把 0~1 这段长度按概率切成一段段：“好”占 0 ~ 0.648，“热”占 0.648 ~ 0.808……
                “转一下”就是让电脑生成一个 0~1 之间的随机数，比如 0.70，它落在“热”那一段，就选“热”。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="从 [0.6, 0.32, 0, 1.2, 2.0, 0.8] 到说出“好”">
        <h3>第一步：给每个候选字打分</h3>
        <p>
          词表里每个字都有一份<strong>输出表</strong>（也是一排数字、也是旋钮），表示“什么样的特征表最适合接这个字”。
          打分就是拿“很”的特征表和每个字的输出表做点积，和第 6 节算相似度一模一样。为了能手算，我们只看 5 个候选字：
        </p>
        <Figure no="9-1" caption="上：第 8 节送来的“很”；下：5 个候选字的输出表（数字为教学设计）">
          <VectorTable
            max={2}
            rows={[
              { label: '最终特征表', word: '很', values: [0.6, 0.32, 0.0, 1.2, 2.0, 0.8] },
              { label: '好 输出表', values: [0.0, 0.0, 0.0, 0.0, 1.5, 0.0], note: '喜欢“正面感”' },
              { label: '热 输出表', values: [0.0, 0.0, 0.0, 0.0, 0.0, 2.0], note: '喜欢“冷热感”' },
              { label: '冷 输出表', values: [0.0, 0.0, 0.0, 0.0, 0.0, 1.5], note: '也喜欢“冷热感”' },
              { label: '不 输出表', values: [0.0, 0.0, 0.0, 0.25, 0.0, 0.25], note: '“很不……”也常见' },
              { label: '差 输出表', values: [0.0, 0.0, 0.0, 0.5, -0.3, 0.0], note: '喜欢程度，讨厌正面' },
            ]}
          />
        </Figure>
        <DataTable
          no="9-2"
          caption="点积打分：只有非 0 的格子需要算"
          columns={[
            { key: 'c', label: '候选字', align: 'center' },
            { key: 'calc', label: '“很” · 输出表', mono: true },
            { key: 's', label: '分数', align: 'center', highlight: true },
          ]}
          rows={[
            { c: '好', calc: '2.0 × 1.5', s: '3.0' },
            { c: '热', calc: '0.8 × 2.0', s: '1.6' },
            { c: '冷', calc: '0.8 × 1.5', s: '1.2' },
            { c: '不', calc: '1.2 × 0.25 + 0.8 × 0.25', s: '0.5' },
            { c: '差', calc: '1.2 × 0.5 + 2.0 × (−0.3)', s: '0.0' },
          ]}
        />
        <p>
          第 8 节补进来的“正面感 2.0”，让“好”拿到了最高分；“冷热感 0.8”让“热”“冷”也有不错的分数；“差”虽然喜欢“很差”这种搭配，
          但被正面感抵消成了 0。<strong>前面每一站的加工，最终都体现在这几个分数上。</strong>
        </p>

        <h3>第二步：分数变概率——Softmax</h3>
        <p>
          第 7 节换算比例时，我们直接“每个数 ÷ 总和”。可分数可能是 0，甚至是负数，直接相除会出问题（负数怎么占比？）。
          Softmax 的办法是先把每个分数变成一个正数，再按比例分：
        </p>
        <span className="formula">概率 = 2.718 的“分数”次方 ÷ 所有字的这个数加起来</span>
        <MathBoost topic="exponent" title="2.718 的几次方：负分也能变成正数">
          <p>
            2.718 的 0 次方是 1，1 次方是 2.72，3 次方是 20.08；就算是 −1 次方，也是正数 0.37。而且分数每多 1，结果就乘一次 2.718，
            所以高分会被<b>放大</b>。下表里的数值直接查数学小抄的表就行，不用自己算。
          </p>
        </MathBoost>
        <DataTable
          no="9-3"
          caption="Softmax 三步：变正数 → 加总 → 按比例分"
          highlightRows={[0]}
          columns={[
            { key: 'c', label: '候选字', align: 'center' },
            { key: 's', label: '分数', align: 'center' },
            { key: 'e', label: '2.718 的分数次方', align: 'center' },
            { key: 'p', label: '÷ 31.00 = 概率', align: 'center', highlight: true },
          ]}
          rows={[
            { c: '好', s: '3.0', e: '20.08', p: '0.648' },
            { c: '热', s: '1.6', e: '4.95', p: '0.160' },
            { c: '冷', s: '1.2', e: '3.32', p: '0.107' },
            { c: '不', s: '0.5', e: '1.65', p: '0.053' },
            { c: '差', s: '0.0', e: '1.00', p: '0.032' },
            { c: '合计', s: '', e: '31.00', p: '1.000' },
          ]}
        />
        <p>
          还记得第 4 节图 4-1 的概率表吗？我们的玩具词表只有 5 个字；真实词表还有几万个别的字，它们合起来分走大约 5% 的概率。
          把上面每个概率乘以 0.95：
        </p>
        <DataTable
          no="9-4"
          caption="玩具词表 × 0.95，再留 5% 给其他几万个字，就是第 4 节的那张概率表"
          columns={[
            { key: 'c', label: '候选字', align: 'center' },
            { key: 'toy', label: '玩具词表（5 个字）', align: 'center' },
            { key: 'real', label: '× 0.95', align: 'center', highlight: true },
          ]}
          rows={[
            { c: '好', toy: '0.648', real: '0.62' },
            { c: '热', toy: '0.160', real: '0.15' },
            { c: '冷', toy: '0.107', real: '0.10' },
            { c: '不', toy: '0.053', real: '0.05' },
            { c: '差', toy: '0.032', real: '0.03' },
            { c: '其他几万个字', toy: '—', real: '0.05' },
          ]}
        />
        <p>
          一个都不差。<strong>第 4 节那张“凭空给出”的概率表，到这里终于知道是怎么一步步算出来的了。</strong>
          （<a className="link" href={href.chapter('04')}>回第 4 节对照</a>）
        </p>

        <h3>第三步：按概率抽签</h3>
        <p>把 0~1 这段长度按概率切开，让电脑生成一个随机数，落在哪段就选哪个字。抽 4 次看看：</p>
        <Figure no="9-2" caption="0~1 按概率切段（玩具词表）；4 个随机数分别抽中 好、热、冷、不">
          <LotteryLine />
        </Figure>
        <MathBoost topic="random" title="按概率抽签：把 0~1 切成一段一段">
          <p>
            “好”占 0 到 0.648，“热”占 0.648 到 0.808（0.648 + 0.160），“冷”占 0.808 到 0.915，依此类推。随机数 0.70 比 0.648 大、比 0.808 小，
            落在“热”那段。段越长，被抽中的机会越大。
          </p>
        </MathBoost>
        <p>
          大多数随机数会落进“好”那一大段，所以模型多数时候说“好”；但偶尔会说“热”或“冷”。而一旦第一个字不同，后面的接龙就走上了不同的路：
        </p>
        <Figure no="9-3" caption="自回归 + 抽签：一个字的不同，会让整段回答走向不同的方向">
          <Branches />
        </Figure>
        <p>这就是“同一个问题问 AI 两次，回答不太一样”的全部秘密：每一步都在抽签，而且每一步的结果都会影响后面所有的步。</p>

        <h3>温度：控制抽签有多敢冒险</h3>
        <p>
          温度是在变成正数之前，先把每个分数<strong>除以</strong>的那个数。温度小于 1，分数之间的差距被拉大，第一名更占优势；
          温度大于 1，差距被抹平，冷门的字机会变多。同样这 5 个分数：
        </p>
        <DataTable
          no="9-5"
          caption="温度不同，同一组分数换算出的概率大不一样（第四板块的代码会打印这张表）"
          columns={[
            { key: 't', label: '温度', align: 'center' },
            { key: 'hao', label: '好', align: 'center' },
            { key: 're', label: '热', align: 'center' },
            { key: 'leng', label: '冷', align: 'center' },
            { key: 'bu', label: '不', align: 'center' },
            { key: 'cha', label: '差', align: 'center' },
            { key: 'feel', label: '效果' },
          ]}
          rows={[
            { t: '0.5', hao: '0.911', re: '0.055', leng: '0.025', bu: '0.006', cha: '0.002', feel: '保守：几乎总说“好”' },
            { t: '1.0', hao: '0.648', re: '0.160', leng: '0.107', bu: '0.053', cha: '0.032', feel: '默认' },
            { t: '2.0', hao: '0.414', re: '0.206', leng: '0.169', bu: '0.119', cha: '0.092', feel: '奔放：各种字都可能' },
          ]}
          highlightRows={[1]}
        />
        <p>
          温度趋近于 0 时，几乎等于“永远挑第一名”。所以写代码、做数学时常把温度调低，求稳；写诗、头脑风暴时调高一点，求变化。
          注意：温度高只是<strong>更随机</strong>，不会让模型更聪明。
        </p>

        <h3>Top-p：先砍掉不靠谱的候选</h3>
        <p>
          真实词表里有几万个字，就算每个的概率都很小，合起来也不少，偶尔抽中一个完全不搭的字，整句话就毁了。
          所以产品里常用 <Term id="top-p">Top-p</Term>：把候选字按概率从高到低排好，依次累加，凑够 p（比如 0.9）就停，只在这些字里抽。
          以我们的 5 个字为例：好 0.648 + 热 0.160 = 0.808，还不够 0.9；再加上冷 0.107 = 0.915，够了。于是“不”和“差”被砍掉，
          只在“好、热、冷”里重新按比例抽签（0.708、0.175、0.117）。
        </p>

        <h3>全程回放：第二篇走完一圈</h3>
        <p>到这里，主线例句终于从头到尾流过了整条流水线。把第 4～9 节的数字放在一起：</p>
        <DataTable
          no="9-6"
          caption="“今天天气很”在每一站的样子（重点跟踪最后一个词“很”）"
          columns={[
            { key: 'stage', label: '站点', nowrap: true },
            { key: 'data', label: '此时的数据', mono: true },
            { key: 'ch', label: '哪一节', align: 'center', nowrap: true },
          ]}
          rows={[
            { stage: '① 输入文字', data: '"今天天气很"', ch: <a className="link" href={href.chapter('04')}>第 4 节</a> },
            { stage: '② 切词', data: '[今天][天气][很] → [1234, 5678, 90]', ch: <a className="link" href={href.chapter('05')}>第 5 节</a> },
            { stage: '③ 变特征表', data: '很 → [0.0, 0.0, 0.0, 1.0]', ch: <a className="link" href={href.chapter('06')}>第 6 节</a> },
            { stage: '④ 上下文关联', data: '很 → [0.6, 0.32, 0.0, 1.2]（看天气占 0.6）', ch: <a className="link" href={href.chapter('07')}>第 7 节</a> },
            { stage: '⑤ 知识加工', data: '很 → [0.6, 0.32, 0.0, 1.2, 2.0, 0.8]', ch: <a className="link" href={href.chapter('08')}>第 8 节</a> },
            { stage: '⑥ 打分', data: '好 3.0 · 热 1.6 · 冷 1.2 · 不 0.5 · 差 0.0', ch: '本节' },
            { stage: '⑥ 概率', data: '好 0.648 · 热 0.160 · 冷 0.107 · …', ch: '本节' },
            { stage: '⑥ 抽签', data: '随机数 0.30 → 选中编号 321 → 翻译回“好”', ch: '本节' },
          ]}
          highlightRows={[7]}
        />
        <p>
          选出的“好”接到句子末尾，变成“今天天气很好”，再从第 ① 站开始走下一圈，这就是第 4 节的自回归循环。
          第二篇到此结束：接龙机的每一个零件，你都亲手算过一遍了。
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="Softmax、温度和抽签，25 行以内">
        <p>
          分数直接用表 9-2 的结果。<code>softmax</code> 函数多了一个温度参数；<code>draw</code> 函数按概率抽签。
          为了让你能对照结果，随机数先写死成 4 个；真实程序里会用 <code>random.random()</code> 每次现场生成。
        </p>
        <CodeBlock
          title="第 ⑥ 站：分数 → 概率 → 抽签"
          code={`
scores = {"好": 3.0, "热": 1.6, "冷": 1.2, "不": 0.5, "差": 0.0}  # 表 9-2 算出的打分
euler_number = 2.718                                       # 数学常数 e 的近似值
def softmax(scores, temperature):                          # 分数 → 概率；temperature 是温度
    powered = {}                                           # 存放每个字的“2.718 的几次方”
    total = 0                                              # 所有结果的总和
    for char in scores:                                    # 逐个候选字
        powered[char] = euler_number ** (scores[char] / temperature)  # 先除以温度，再变成正数
        total = total + powered[char]                      # 累加
    probabilities = {}                                     # 准备装概率
    for char in powered:                                   # 逐个候选字
        probabilities[char] = round(powered[char] / total, 3)  # 除以总和 → 加起来等于 1
    return probabilities                                   # 返回概率表
for temperature in [1.0, 0.5, 2.0]:                        # 试三种温度
    print("温度", temperature, "→", softmax(scores, temperature))  # 打印概率表
def draw(probabilities, lottery_number):                   # 按概率抽签；lottery_number 是 0~1 之间的随机数
    running_total = 0                                      # 从 0 开始往上累加
    for char in probabilities:                             # 把 0~1 按概率切成一段一段
        running_total = running_total + probabilities[char]   # 这个字那一段的右端
        if lottery_number < running_total:                 # 随机数落在这一段里
            return char                                    #   就选中这个字
    return char                                            # 兜底：防止四舍五入误差
table = softmax(scores, 1.0)                               # 温度 1.0 的概率表
for lottery_number in [0.30, 0.70, 0.85, 0.95]:            # 假装抽了 4 次签（真实程序用 random.random()）
    print("随机数", lottery_number, "→ 选中", draw(table, lottery_number))  # 打印抽中的字
`}
          output={`
温度 1.0 → {'好': 0.648, '热': 0.16, '冷': 0.107, '不': 0.053, '差': 0.032}
温度 0.5 → {'好': 0.911, '热': 0.055, '冷': 0.025, '不': 0.006, '差': 0.002}
温度 2.0 → {'好': 0.414, '热': 0.206, '冷': 0.169, '不': 0.119, '差': 0.092}
随机数 0.3 → 选中 好
随机数 0.7 → 选中 热
随机数 0.85 → 选中 冷
随机数 0.95 → 选中 不
`}
        />
        <p>
          前三行就是表 9-5，后四行就是图 9-2。<code>euler_number ** x</code> 是 Python 的“乘方”写法，<code>2.718 ** 3</code> 就是 2.718 的 3 次方。
          把这段代码接在第 8 节的代码后面，再套进第 4 节的接龙循环，一台“玩具接龙机”的完整流程就齐了。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="输出端的黑话">
        <JargonTable
          rows={[
            { term: 'Logits', plain: '每个候选字的原始分数，还没换算成概率', step: '三 · 表 9-2' },
            { term: '输出层 LM Head / Unembedding', formula: 'logits = h · W_U', plain: '所有候选字的输出表摞成的大表；用它和最终特征表做点积打分', step: '三 · 图 9-1' },
            { term: 'Softmax', formula: 'pᵢ = e^(zᵢ) ÷ Σ e^(zⱼ)', plain: '每个分数变成 2.718 的分数次方，再除以总和', step: '三 · 表 9-3' },
            { term: '概率分布 Probability Distribution', plain: '所有候选字的概率表，加起来等于 1', step: '三 · 表 9-3 最后一列' },
            { term: '温度 Temperature', formula: 'zᵢ ÷ T', plain: '先把分数除以 T 再做 softmax；T 小求稳，T 大求变化', step: '三 · 表 9-5' },
            { term: '贪心解码 Greedy Decoding / argmax', plain: '永远挑概率最高的那个字，等于温度趋近 0', step: '一 · 表 9-1' },
            { term: '采样 Sampling', plain: '按概率抽签选字', step: '三 · 图 9-2' },
            { term: 'Top-k', plain: '只在概率前 k 名里抽', step: '三 · Top-p 一段' },
            { term: 'Top-p / 核采样 Nucleus Sampling', plain: '从高到低累加概率，凑够 p 就停，只在这些字里抽', step: '三 · Top-p 一段' },
            { term: '随机种子 Seed', plain: '固定随机数的“起点”。种子相同，抽签结果就能复现', step: '四 · 写死的随机数' },
            { term: '解码策略 Decoding Strategy', plain: '“怎么从概率表里挑字”的整套规则：温度、Top-p、重复惩罚等', step: '三 · 第三步之后' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="你能讲清楚 AI 为什么“每次说得不一样”吗？">
        <Feynman
          items={[
            {
              q: '朋友问：“为什么同一个问题问 AI 两次，回答不一样？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  模型每一步都会给所有候选字算出一张概率表，然后按概率抽签，而不是总挑第一名，所以每次可能抽到不同的字。
                  一旦某个字不同，后面的接龙就会沿着不同的方向继续，整段回答自然就不一样了。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '回答不一样，是因为模型这两次“想法变了”或者“学到了新东西”。',
                  right: '旋钮一点没变，概率表也一样，不同只来自抽签的随机性。把温度调到接近 0，回答通常就会非常接近甚至完全一样。',
                },
              ],
            },
            {
              q: 'AI 产品里的“温度”调的是什么？调高一点，AI 会更聪明、更有创意吗？',
              answer: (
                <p>
                  温度是在换算概率之前，把每个分数先除以的那个数。调低，第一名的概率被放大，回答更稳定；调高，概率被抹平，冷门的字更容易被抽中，回答更多样。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '温度越高，AI 越有创意、越聪明。',
                  right: '温度只改变“抽签有多随机”，不改变模型的知识和能力。太高反而容易抽到不搭的字，胡言乱语。',
                },
              ],
            },
            {
              q: '概率最高的那个字，一定是“正确”的吗？',
              answer: (
                <p>
                  不一定。概率高只说明在训练过的海量文字里，这样接“最顺、最常见”，不代表它符合事实。
                  当模型对某件事其实没学准时，它依然会给某个说法很高的概率，并且说得很流畅，这就是第 11 节要讲的“幻觉”。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '模型给出 0.9 的概率，说明它有 90% 的把握是对的。',
                  right: '这个概率衡量的是“接得顺不顺”，不是“说得对不对”。顺和对，是两回事。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
