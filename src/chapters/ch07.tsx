import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip, VectorTable,
} from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 7 节　自注意力 Self-Attention：读懂上下文的关键
 * 因果链：查表得到的特征表和上下文无关 → 最后一个词“很”不知道自己在形容谁
 *        → 让每个词回头看：Q 问、K 答、按分数比例混合 V，再加回自己
 *        → 主线：“很”看 今天 0.2 / 天气 0.6 / 很 0.2 → 新的“很” = [0.6, 0.32, 0, 1.2]
 *        → 只能往前看（因果遮罩）；多头 = 多个角度同时看
 * 数字承接第 6 节的特征表，输出交给第 8 节。
 * ═══════════════════════════════════════════════════════ */

const DIMS4 = ['天气感', '时间感', '食物感', '程度感']

/** 图 7-1：“很”回头看，线越粗 = 比例越大 */
function LookBack() {
  const xs = [80, 230, 380]
  const words: [string, 1 | 2 | 3][] = [
    ['今天', 1],
    ['天气', 2],
    ['很', 3],
  ]
  const weights = [0.2, 0.6, 0.2]
  return (
    <svg viewBox="0 0 560 200" className="mx-auto block w-full max-w-[560px]" role="img" aria-label="很 回头看 今天 0.2、天气 0.6、自己 0.2">
      {/* 弧线：从“很”出发 */}
      <path d={`M ${xs[2]} 128 C ${xs[2]} 30, ${xs[0]} 30, ${xs[0]} 128`} fill="none" stroke="var(--st-attention)" strokeWidth={2 + weights[0] * 18} strokeOpacity={0.45} />
      <path d={`M ${xs[2]} 128 C ${xs[2]} 60, ${xs[1]} 60, ${xs[1]} 128`} fill="none" stroke="var(--st-attention)" strokeWidth={2 + weights[1] * 18} strokeOpacity={0.8} />
      <path d={`M ${xs[2] + 40} 142 C ${xs[2] + 95} 120, ${xs[2] + 95} 185, ${xs[2] + 40} 162`} fill="none" stroke="var(--st-attention)" strokeWidth={2 + weights[2] * 18} strokeOpacity={0.45} />
      <text x={(xs[0] + xs[2]) / 2} y={40} textAnchor="middle" fill="var(--ink-2)" fontSize={13} fontWeight={700} stroke="var(--card)" strokeWidth={5} paintOrder="stroke">0.2</text>
      <text x={(xs[1] + xs[2]) / 2} y={62} textAnchor="middle" fill="var(--st-attention)" fontSize={15} fontWeight={700} stroke="var(--card)" strokeWidth={5} paintOrder="stroke">0.6</text>
      <text x={xs[2] + 100} y={157} fill="var(--ink-2)" fontSize={13} fontWeight={700}>0.2 看自己</text>
      {words.map(([w, tone], i) => (
        <g key={w}>
          <rect x={xs[i] - 40} y={130} width={80} height={44} rx={9} fill={`color-mix(in srgb, var(--tk-${tone}) 14%, var(--card))`} stroke={`var(--tk-${tone})`} strokeWidth={2} />
          <text x={xs[i]} y={158} textAnchor="middle" fill="var(--ink)" fontSize={17} fontWeight={700}>{w}</text>
        </g>
      ))}
    </svg>
  )
}

/** 图 7-2：注意力比例表（只能往前看） */
function CausalGrid() {
  const words = ['今天', '天气', '很']
  const tones: (1 | 2 | 3)[] = [1, 2, 3]
  const grid: (number | null)[][] = [
    [1.0, null, null],
    [0.3, 0.7, null],
    [0.2, 0.6, 0.2],
  ]
  return (
    <div className="mx-auto w-fit">
      <div className="mb-2 text-center text-xs text-ink-3">每一行：这个词回头看时，分给各个词的比例（每行加起来 = 1）</div>
      <table className="border-separate border-spacing-1 text-[0.88rem]">
        <thead>
          <tr>
            <th className="pr-2 text-right text-xs font-normal text-ink-3">谁在看 ↓ ／ 被看 →</th>
            {words.map((w, i) => (
              <th key={w} className="px-1">
                <TokenChip text={w} tone={tones[i]} size="sm" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((row, r) => (
            <tr key={r}>
              <td className="pr-2 text-right">
                <TokenChip text={words[r]} tone={tones[r]} size="sm" />
              </td>
              {row.map((v, c) => (
                <td key={c} className="p-0">
                  {v === null ? (
                    <span className="flex h-11 w-16 items-center justify-center rounded-md border border-dashed border-line text-[0.75rem] text-ink-3">
                      🚫 看不到
                    </span>
                  ) : (
                    <span
                      className="flex h-11 w-16 items-center justify-center rounded-md font-mono font-bold"
                      style={{
                        background: `color-mix(in srgb, var(--st-attention) ${Math.round(v * 70)}%, var(--card))`,
                        color: v > 0.5 ? 'var(--card)' : 'var(--ink)',
                      }}
                    >
                      {v.toFixed(1)}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Chapter07() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="同一个“很”，后面该接“好”“大”还是“快”？">
        <p>
          上一节，三个编号查出了三排数字。可查表有个天生的毛病：<strong>它只看编号，不看上下文</strong>。
          不管“很”出现在哪句话里，查到的永远是同一排 <code>[0.0, 0.0, 0.0, 1.0]</code>，只有“程度感”，完全不知道自己在形容谁。
        </p>
        <p>而接龙要猜的下一个字，恰恰取决于“很”在形容谁：</p>
        <DataTable
          no="7-1"
          caption="最后一个词都是“很”，正确答案却各不相同"
          columns={[
            { key: 's', label: '前文', mono: true },
            { key: 'last', label: '最后一个词的特征表', mono: true },
            { key: 'a', label: '正确的下一个字', align: 'center', highlight: true },
          ]}
          rows={[
            { s: '今天天气很', last: '[0, 0, 0, 1]', a: '好' },
            { s: '外面的雨下得很', last: '[0, 0, 0, 1]', a: '大' },
            { s: '他跑得很', last: '[0, 0, 0, 1]', a: '快' },
          ]}
        />
        <p>
          如果只看“很”自己那排数字，三句话的输入一模一样，模型只能给出一模一样的答案，至少错两句。
          同样的毛病也出在“苹果”身上：“吃苹果”和“买苹果手机”里的“苹果”，查到的也是同一排数字。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            每个词的特征表必须<strong>根据上下文更新</strong>：“很”得知道自己在形容“天气”，“苹果”得知道旁边是“吃”还是“手机”。
            也就是说，词和词之间要能<strong>互相交换信息</strong>。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="每个词都回头看看，按“相关程度”把别人的信息混进来">
        <OneLiner>
          <strong>
            <Term id="attention">自注意力</Term> = 让句子里每个词都回头看看其他词：先给“谁和我有关”打分，再把分数换算成比例，
            按比例把别人的信息混进自己的特征表。
          </strong>
          经过这一站，“很”就不再是一个孤零零的“很”，而是“形容天气的很”。
        </OneLiner>

        <Analogy
          title="带着问题去图书馆查资料"
          scene={
            <>
              <p>你带着一个问题走进图书馆，整个查资料过程分三样东西：</p>
              <ul>
                <li><b>你的问题（Query，简称 Q）：</b>“我想找讲天气的书。”</li>
                <li><b>每本书书脊上的标签（Key，简称 K）：</b>“气象”“历史”“烹饪”……你拿问题去对标签，越对得上，越值得读。</li>
                <li><b>书里的内容（Value，简称 V）：</b>对得上的书你认真读、多摘抄；对不上的扫一眼就过。最后你的笔记是各本书内容按比例拼出来的。</li>
              </ul>
            </>
          }
          limit={
            <>
              <p>
                真实模型里，问题、标签、内容都不是文字，而是<strong>三排数字</strong>，由每个词的特征表分别乘上三组旋钮算出来，
                “该问什么、该贴什么标签”都是训练拧出来的。
              </p>
              <p>
                另外，图书馆里只有你一个人在查；在自注意力里，<strong>句子里每个词同时都在当“查资料的人”</strong>，也同时都是“被查的书”。
                而且一层里同时有几十组这样的查询，从不同角度看。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，一共四步，全是前面学过的算术：
                ① 打分 = Q 和每个词的 K 做<b>点积</b>（第 6 节）；
                ② 把分数换算成加起来等于 1 的<b>比例</b>；
                ③ 按比例把每个词的 V 加起来，也就是<b>加权求和</b>（第 3 节）；
                ④ 把结果<b>加回</b>自己原来的特征表上。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="跟着“很”回头看一遍：四步算出新的特征表">
        <p>
          句子里三个词都会做自注意力，我们重点跟踪最后一个词“很”，因为<strong>猜下一个字，用的就是最后一个位置的特征表</strong>。
        </p>

        <h3>准备：每个词的 Q、K、V</h3>
        <p>
          为了能心算，我们做两个简化：K 只有 2 格 [被形容对象感，时间感]；V 直接用上一节的特征表（真实模型里 V 也要先乘一组旋钮）。
          “很”提出的问题是 Q = [1.0, 0.0]，意思是“我在找被我形容的那个东西”。
        </p>
        <DataTable
          no="7-2"
          caption="三个词的标签 K 和内容 V（数字为教学设计）"
          columns={[
            { key: 'w', label: '词', nowrap: true },
            { key: 'k', label: 'K：书脊标签 [被形容对象感, 时间感]', mono: true },
            { key: 'v', label: 'V：能提供的内容（上一节的特征表）', mono: true },
          ]}
          rows={[
            { w: <TokenChip text="今天" tone={1} size="sm" />, k: '[0.2, 1.0]', v: '[0.0, 1.0, 0.0, 0.0]' },
            { w: <TokenChip text="天气" tone={2} size="sm" />, k: '[0.6, 0.0]', v: '[1.0, 0.2, 0.0, 0.0]' },
            { w: <TokenChip text="很" tone={3} size="sm" />, k: '[0.2, 0.0]', v: '[0.0, 0.0, 0.0, 1.0]' },
          ]}
        />

        <h3>第一步：打分——Q 和每个 K 做点积</h3>
        <DataTable
          no="7-3"
          caption="“很”的问题 Q = [1.0, 0.0] 和每个词的标签对一对"
          columns={[
            { key: 'w', label: '被看的词', nowrap: true },
            { key: 'calc', label: 'Q · K', mono: true },
            { key: 's', label: '分数', align: 'center', highlight: true },
          ]}
          rows={[
            { w: '今天', calc: '1.0×0.2 + 0.0×1.0', s: '0.2' },
            { w: '天气', calc: '1.0×0.6 + 0.0×0.0', s: '0.6' },
            { w: '很（自己）', calc: '1.0×0.2 + 0.0×0.0', s: '0.2' },
          ]}
        />
        <p>“天气”的标签和“很”的问题最对得上，分数最高。“今天”虽然很重要，但它是时间，不是“很”要形容的对象。</p>

        <h3>第二步：把分数换算成比例</h3>
        <p>
          三个分数加起来是 0.2 + 0.6 + 0.2 = 1.0，每个分数除以 1.0，比例就是 <b>0.2、0.6、0.2</b>。意思是：“很”的注意力有六成放在“天气”上。
        </p>
        <MathBoost topic="normalize" title="按比例分：每个数 ÷ 总和">
          <p>
            “换算成比例”就是每个分数除以分数总和，结果加起来正好等于 1。这里为了心算直接相除；真实模型用的是一个叫 <b>softmax</b> 的升级版公式，
            能处理负数分数，第 9 节会细讲，思路完全一样：分数越高，占比越大。
          </p>
        </MathBoost>
        <Figure no="7-1" caption="“很”回头看：线越粗，分到的比例越大">
          <LookBack />
        </Figure>

        <h3>第三步：按比例混合每个词的 V</h3>
        <p>每个词的内容 V 乘上自己的比例，再逐格加起来：</p>
        <Figure no="7-2" caption="比例 × 内容，逐格相加（颜色越深数值越大）">
          <VectorTable
            dims={DIMS4}
            rows={[
              { label: '0.2 ×', word: '今天', values: [0.0, 0.2, 0.0, 0.0], note: '= 0.2 × [0, 1.0, 0, 0]' },
              { label: '0.6 ×', word: '天气', values: [0.6, 0.12, 0.0, 0.0], note: '= 0.6 × [1.0, 0.2, 0, 0]' },
              { label: '0.2 ×', word: '很', values: [0.0, 0.0, 0.0, 0.2], note: '= 0.2 × [0, 0, 0, 1.0]' },
              { label: <b className="text-ink">混合结果</b>, values: [0.6, 0.32, 0.0, 0.2], note: '逐格加起来' },
            ]}
          />
        </Figure>
        <MathBoost topic="weighted-sum" title="按比例混合 = 加权求和">
          <p>
            第 3 节的加权求和是“输入 × 权重，再加起来”。这里的“权重”就是刚算出的比例 0.2、0.6、0.2，“输入”是三排 V。
            因为比例加起来等于 1，这种加权求和也叫<b>加权平均</b>。
          </p>
        </MathBoost>

        <h3>第四步：加回自己原来的特征表</h3>
        <p>
          混合结果里，“很”自己的程度感只剩 0.2，直接替换掉原来的特征表会丢失“我是程度副词”这个信息。
          所以模型的做法是<strong>把混合结果加到原来的特征表上</strong>：原来的 + 听来的。
        </p>
        <Figure no="7-3" caption="“很”的特征表：经过自注意力前后对比">
          <VectorTable
            dims={DIMS4}
            max={1.2}
            rows={[
              { label: '原来的', word: '很', values: [0.0, 0.0, 0.0, 1.0] },
              { label: '+ 听来的', values: [0.6, 0.32, 0.0, 0.2] },
              { label: '= 新的', word: '很', values: [0.6, 0.32, 0.0, 1.2], highlight: [0], note: '天气感从 0 变成 0.6' },
            ]}
          />
        </Figure>
        <p>
          看那一格高亮：新的“很”有了 <strong>0.6 的天气感</strong>。它不再是一个孤零零的程度副词，而是“在形容天气的很”。
          这排 <code>[0.6, 0.32, 0.0, 1.2]</code> 会被交给下一站。“加回自己”这个做法有个专业名字叫<Term id="residual">残差连接</Term>，第 8 节还会用到。
        </p>

        <h3>“吃苹果”和“买苹果手机”怎么分开</h3>
        <p>同样的四步，放到“苹果”的例子上（比例为示意）：</p>
        <DataTable
          no="7-4"
          caption="意思是在“回头看”的过程中被拼出来的"
          columns={[
            { key: 's', label: '句子', mono: true, nowrap: true },
            { key: 'who', label: '谁在回头看', nowrap: true },
            { key: 'look', label: '主要看向' },
            { key: 'got', label: '混进来的信息' },
          ]}
          rows={[
            { s: '我吃苹果', who: '苹果', look: '吃（0.7）', got: '食物感 → 这是水果' },
            { s: '我买苹果手机', who: '苹果', look: '买（0.6）', got: '只知道“能买”，水果还是手机仍不确定' },
            { s: '我买苹果手机', who: '手机', look: '苹果（0.6）', got: '品牌信息 → 这是苹果牌手机' },
          ]}
        />
        <p>
          注意第二、三行：在“买苹果手机”里，“苹果”这个位置还看不到后面的“手机”，所以它自己仍然模糊；
          等轮到“手机”回头看时，才把“苹果”的品牌信息吸收进来。<strong>一句话的完整意思，是在后面的词上一点点拼出来的。</strong>
        </p>

        <h3>规矩：只能往前看</h3>
        <p>
          为什么“苹果”看不到后面的“手机”？因为接龙机训练时做的是“看着前文猜下一个字”，如果允许偷看后面的字，就等于偷看答案，什么也学不会。
          所以每个词只能看自己和前面的词，这条规矩叫<Term id="causal-mask">因果遮罩</Term>：
        </p>
        <Figure no="7-4" caption="主线例句的注意力比例：每个词只能看自己和前面的词（第一、二行数字为示意，第三行就是我们刚算出的）">
          <CausalGrid />
        </Figure>

        <h3>多头：同时从好几个角度看</h3>
        <p>
          刚才“很”只问了一个问题：“我在形容谁？”真实模型一层里同时有几十组 Q/K/V，叫<Term id="multi-head">多头注意力</Term>，
          每组用自己的旋钮、问不同的问题。比如一个头关心“我在形容谁”，另一个头关心“现在说的是什么时间”，还有的头专门找代词指的是谁。
          各个头的结果拼起来，再交给下一站。和神经元一样，每个头具体关心什么，是训练出来的，人类只能事后去猜。
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="四步自注意力：打分、比例、混合、加回">
        <p>代码严格按照上面的四步来写，数字和表 7-2 完全一致。真实模型会对每个词、每个头都做一遍，这里只算“很”这一个位置。</p>
        <CodeBlock
          title="“很”的自注意力"
          code={`
words = ["今天", "天气", "很"]                                       # 主线例句的三个 Token
keys = {"今天": [0.2, 1.0], "天气": [0.6, 0.0], "很": [0.2, 0.0]}      # K：每个词的“书脊标签”
values = {"今天": [0.0, 1.0, 0.0, 0.0], "天气": [1.0, 0.2, 0.0, 0.0], "很": [0.0, 0.0, 0.0, 1.0]}  # V：每个词能提供的内容
query = [1.0, 0.0]                                                  # Q：“很”的提问——我在形容谁？
scores = []                                                         # 第 1 步：给每个词打分
for w in words:                                                     # 逐个词（包括“很”自己）
    score = query[0] * keys[w][0] + query[1] * keys[w][1]           # 点积：Q 和 K 对应相乘再相加
    scores.append(score)                                            # 记下分数
total = sum(scores)                                                 # 第 2 步：分数加起来
weights = []                                                        # 换算成比例（加起来等于 1）
for i in range(len(words)):                                         # 逐个词
    weights.append(round(scores[i] / total, 2))                     # 每个分数 ÷ 总分
    print("“很”看", words[i], "：打分", round(scores[i], 2), "→ 比例", weights[i])  # 打印打分和比例
mixed = [0, 0, 0, 0]                                                # 第 3 步：按比例混合各词的 V
for i in range(len(words)):                                         # 逐个词
    for d in range(4):                                              # 逐格
        mixed[d] = mixed[d] + weights[i] * values[words[i]][d]      # 比例 × 内容，累加
mixed_rounded = []                                                  # 整理成两位小数，方便阅读
new_hen = []                                                        # 第 4 步：加回“很”原来的特征表
for d in range(4):                                                  # 逐格
    mixed_rounded.append(round(mixed[d], 2))                        # 听来的
    new_hen.append(round(values["很"][d] + mixed[d], 2))             # 原来的 + 听来的
print("混合结果：", mixed_rounded)                                   # 打印混合结果
print("新的“很”：", new_hen)                                         # 打印更新后的“很”
`}
          output={`
“很”看 今天 ：打分 0.2 → 比例 0.2
“很”看 天气 ：打分 0.6 → 比例 0.6
“很”看 很 ：打分 0.2 → 比例 0.2
混合结果： [0.6, 0.32, 0.0, 0.2]
新的“很”： [0.6, 0.32, 0.0, 1.2]
`}
        />
        <p>
          最后一行就是图 7-3 的结果。注意 <code>keys</code>、<code>values</code>、<code>query</code> 在这里是直接写好的；
          真实模型里，它们由每个词的特征表分别乘上三张旋钮表算出来，这三张旋钮表正是训练时要拧的东西。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="注意力相关的黑话">
        <JargonTable
          rows={[
            { term: '自注意力 Self-Attention', plain: '句子里每个词回头看其他词，按相关程度吸收信息', step: '三 · 整个四步' },
            { term: '查询 / 键 / 值 Query / Key / Value', plain: '我要找什么 / 我身上的标签 / 我能提供的内容', step: '三 · 表 7-2' },
            { term: '投影矩阵', formula: 'Q = x·W_Q，K = x·W_K，V = x·W_V', plain: '三张旋钮表：把特征表 x 变成 Q、K、V', step: '四 · 末尾说明' },
            { term: '注意力分数 Attention Score', formula: 'q · k', plain: 'Q 和 K 的点积', step: '三 · 第一步' },
            { term: '缩放 Scaled', formula: '÷ √d', plain: '分数先除以一个固定数，防止格子多时分数太大（不影响理解）', step: '三 · 第一步的细节' },
            { term: '注意力权重 Attention Weights', plain: '换算后的比例，每行加起来等于 1', step: '三 · 第二步、图 7-4' },
            { term: '注意力公式', formula: 'softmax(Q·Kᵀ / √d) · V', plain: '打分 → 换算比例 → 按比例混合 V，一行写完', step: '三 · 第一～三步' },
            { term: '残差连接 Residual Connection', formula: 'x + Attention(x)', plain: '把结果加回原来的特征表', step: '三 · 第四步' },
            { term: '因果遮罩 Causal Mask', plain: '只能看自己和前面的词，不能偷看后面的', step: '三 · 图 7-4' },
            { term: '多头注意力 Multi-Head Attention', plain: '同时开几十组 Q/K/V，从不同角度看', step: '三 · 多头' },
            { term: '上下文表示 Contextual Representation', plain: '吸收了上下文之后的特征表，比如“形容天气的很”', step: '三 · 图 7-3' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="你能讲清楚自注意力吗？">
        <Feynman
          items={[
            {
              q: '面试官问：“用大白话说说自注意力是干什么的？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  查表得到的特征表不看上下文，所以要让每个词回头看看前面的词：先打分判断谁和自己相关，再按比例把相关词的信息混进自己的特征表。
                  这样“很”就知道自己在形容“天气”，“苹果”也能根据旁边是“吃”还是“手机”变成不同的意思。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '“注意力”说明模型像人一样会集中精神、有意识地关注。',
                  right: '它只是打分、换算比例、加权求和这几步算术，名字是个比喻。',
                },
              ],
            },
            {
              q: 'Q、K、V 分别是什么？为什么要分成三样，而不是直接拿特征表互相比？',
              answer: (
                <p>
                  Q 是“我要找什么”，K 是“我身上贴的标签”，V 是“我真正能提供的内容”。分开是因为“我想找的”“我被别人找时的样子”“我能给的内容”往往不是一回事：
                  “很”想找被形容的对象，但别人找到“很”时想拿到的是“程度”。三组旋钮让模型能分别学这三件事。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'Q、K、V 是三段不同的文字。',
                  right: '它们是从同一个词的特征表，乘上三组不同的旋钮算出来的三排数字。',
                },
              ],
            },
            {
              q: '为什么每个词只能往前看，不能看后面的词？',
              answer: (
                <p>
                  因为接龙机的任务是“看着前文猜下一个字”。训练时如果允许看后面，模型直接抄答案就行，什么规律也学不到；
                  真正使用时，后面的字还没生成，本来也看不到。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '只有最后一个词在做注意力。',
                  right: '每个词都同时在做，每个位置都会更新自己的特征表。只是猜下一个字时，用的是最后一个位置的结果。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
