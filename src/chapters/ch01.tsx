import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, StepFlow, Term, TokenChip,
} from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 1 节　写死规则 vs 让电脑自己找规律
 * 因果链：想做接龙 → if-else 窄了不够用、宽了闹笑话、组合多到写不完
 *        → 换思路：只搭带旋钮的骨架，给例子，让电脑把旋钮拧对
 *        → 奶茶机手算：规律藏在 w=5、b=−50 两个数字里
 *        → 大模型 = 同一种机器，旋钮多到 70 亿个
 * ═══════════════════════════════════════════════════════ */

/** 图 1-1：带两个旋钮的奶茶机器 */
function KnobMachine() {
  const knob = (cx: number, angle: number, label: string, value: string) => (
    <g>
      <circle cx={cx} cy={122} r={22} fill="var(--card)" stroke="var(--brand)" strokeWidth={3} />
      <line
        x1={cx}
        y1={122}
        x2={cx + 15 * Math.sin((angle * Math.PI) / 180)}
        y2={122 - 15 * Math.cos((angle * Math.PI) / 180)}
        stroke="var(--brand)"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <text x={cx} y={166} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={700}>{label}</text>
      <text x={cx} y={184} textAnchor="middle" fill="var(--ink-3)" fontSize={12.5}>{value}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 640 220" className="mx-auto block w-full max-w-[640px]" role="img" aria-label="输入气温，经过带两个旋钮的机器，输出预测杯数">
      <defs>
        <marker id="arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      <rect x={8} y={84} width={112} height={56} rx={10} fill="var(--paper)" stroke="var(--line)" strokeWidth={2} />
      <text x={64} y={107} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>输入</text>
      <text x={64} y={128} textAnchor="middle" fill="var(--ink)" fontSize={17} fontWeight={700}>气温 30°C</text>
      <line x1={124} y1={112} x2={176} y2={112} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr1)" />
      <rect x={182} y={20} width={276} height={182} rx={16} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth={2.5} />
      <text x={320} y={48} textAnchor="middle" fill="var(--ink)" fontSize={15} fontWeight={700}>模型 = 机器的骨架</text>
      <text x={320} y={74} textAnchor="middle" fill="var(--ink-2)" fontSize={14} fontFamily="monospace">杯数 = w × 气温 + b</text>
      {knob(262, 60, '参数 w', '当前 = 5')}
      {knob(378, -40, '参数 b', '当前 = −50')}
      <line x1={462} y1={112} x2={514} y2={112} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr1)" />
      <rect x={520} y={84} width={112} height={56} rx={10} fill="var(--card)" stroke="var(--green)" strokeWidth={2} />
      <text x={576} y={107} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>输出</text>
      <text x={576} y={128} textAnchor="middle" fill="var(--ink)" fontSize={17} fontWeight={700}>≈ 100 杯</text>
    </svg>
  )
}

/** 图 1-2：两种编程方式对比 */
function TwoWays() {
  const card = (title: string, color: string, steps: [string, string][]) => (
    <div className="flex-1 rounded-xl border-2 p-4" style={{ borderColor: color }}>
      <div className="mb-3 text-center font-bold text-ink">{title}</div>
      <ol className="!list-none space-y-2 !pl-0 text-[0.9rem]">
        {steps.map(([who, what], i) => (
          <li key={i} className="flex gap-2 rounded-md bg-paper-2 px-3 py-2">
            <span className="shrink-0 font-semibold text-ink">{who}</span>
            <span className="text-ink-2">{what}</span>
          </li>
        ))}
      </ol>
    </div>
  )
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      {card('写死规则（传统编程）', 'var(--line)', [
        ['人：', '自己琢磨出规律'],
        ['人：', '把规律翻译成 if-else'],
        ['电脑：', '照着规则执行'],
        ['结果：', '人没想到的情况，电脑就不会'],
      ])}
      {card('让电脑自己找规律（机器学习）', 'var(--brand)', [
        ['人：', '搭一个带旋钮的骨架'],
        ['人：', '准备一堆例子（题目 + 正确答案）'],
        ['电脑：', '把旋钮拧到和例子最吻合的位置'],
        ['结果：', '规律藏在旋钮的数字里'],
      ])}
    </div>
  )
}

export default function Chapter01() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="if-else 写到宇宙毁灭，也教不会电脑接龙">
        <p>
          这本书只追一句话：给电脑输入
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
          </span>
          ，让它说出下一个字 <TokenChip text="好" tone={4} size="sm" />。你我一秒钟就能做到。
          那么最直接的想法是：你学过 Python 的 <code>if</code>，<strong>遇到什么句子就返回什么字</strong>，不就行了？
        </p>

        <CodeBlock
          title="规则版接龙程序"
          code={`
def next_char(text):                  # 接龙函数：给一句话，返回下一个字
    if text == "今天天气很":           # 规则 1：遇到一模一样的句子
        return "好"                   #         就回答“好”
    elif text.endswith("很"):         # 规则 2：放宽一点，凡是以“很”结尾的句子
        return "好"                   #         也都回答“好”
    return "？"                       # 其他情况：不知道
print(next_char("今天天气很"))          # 测试 1：原句
print(next_char("今天天气真"))          # 测试 2：只换了最后一个字
print(next_char("外面的雨下得很"))       # 测试 3：同样以“很”结尾
`}
          output={`
好
？
好
`}
        />

        <p>三个测试，暴露了两个方向相反的毛病：</p>
        <DataTable
          no="1-1"
          caption="规则写窄了不够用，写宽了闹笑话"
          columns={[
            { key: 'input', label: '输入', mono: true, nowrap: true },
            { key: 'out', label: '程序回答', align: 'center' },
            { key: 'why', label: '问题出在哪' },
          ]}
          rows={[
            { input: '今天天气很', out: '好 ✅', why: '写进规则的那一句，当然答得对' },
            { input: '今天天气真', out: '？ ❌', why: '规则太窄：只差一个字就不认识了' },
            { input: '外面的雨下得很', out: '好 ❌', why: '规则太宽：“雨下得很好”不通，应该是“大”' },
          ]}
        />

        <p>
          你可能会想：那就继续补规则呗——“如果前面出现了‘雨’，就回答‘大’”。可马上又会碰到“雨停了，天气很”……
          <strong>每补一条规则，就冒出十个新例外</strong>，因为语言里的规律是一层套一层、互相打架的。
        </p>
        <p>
          更要命的是数量。常用汉字大约 3500 个，光是“5 个字的开头”就有 3500 × 3500 × 3500 × 3500 × 3500 ≈ <strong>52 亿亿种</strong>组合。
          就算每秒写一条规则、不吃不睡，也要写<strong>一百六十多亿年</strong>，比宇宙的年龄（约 138 亿年）还长。
        </p>

        <MathBoost topic="big-numbers" title="“亿亿”有多大？">
          <p>
            1 亿 = 1 后面 8 个 0；1 亿亿 = 1 后面 16 个 0。3500 的 5 次方约等于 525,000,000,000,000,000（18 位数），也就是 52.5 亿亿。
            一年约有 3150 万秒，除下来约 166 亿年。
          </p>
        </MathBoost>

        <Callout kind="problem" title="卡点总结">
          <p>
            “<strong>人先想明白规律，再一条条翻译成 if-else</strong>”这条路，在语言这件事上彻底走不通：规则写不全、会打架、数量还是天文数字。
            我们必须换一种让电脑获得本事的方式。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="不教规则，给例子：让电脑自己把旋钮拧对">
        <OneLiner>
          <strong>机器学习 = 人只搭一台“带旋钮的计算机器”，再拿一大堆“题目 + 正确答案”给它练，让电脑把旋钮拧到猜得最准的位置。</strong>
          这台机器的骨架叫<Term id="model">模型</Term>，骨架上的旋钮叫<Term id="parameter">参数</Term>。
        </OneLiner>

        <Analogy
          title="调淋浴的水温"
          scene={
            <>
              <p>
                酒店里的淋浴有冷、热两个阀门。你不知道、也不需要知道“冷水阀转 37 度、热水阀转 52 度 = 40°C”这种规则。你只会做一件事：
                <strong>拧一下 → 伸手试 → 太烫就往冷那边拧一点 → 再试</strong>。几次之后，水温刚好。
              </p>
              <p>此时两个阀门停在的位置，就“记住”了“这个酒店的合适水温”这条规律——虽然你从没把它写下来。</p>
            </>
          }
          limit={
            <>
              <p>
                淋浴只有 2 个阀门，你靠皮肤判断“太烫”；真实的大模型有<strong>几十亿个</strong>旋钮，“试水温”是拿海量文字去对答案，
                “拧”也不是用手一个个拧，而是一套计算同时调整所有旋钮（下一节讲）。
              </p>
              <p>另外，你大概知道每个阀门管什么；而大模型里每个旋钮具体管什么，连造它的工程师也大多说不清。</p>
            </>
          }
          ground={
            <>
              <p>
                在电脑里，“旋钮”不是实物，就是<strong>内存里存着的一个小数</strong>，比如 <code>w = 5.0</code>、<code>b = -50.0</code>。
                “拧旋钮”就是把这个变量改成另一个数；“模型”就是一段固定的算式，比如 <code>w * 气温 + b</code>。
                一个 7B 模型，就是内存里存着约 70 亿个这样的小数，外加一段固定的计算步骤。
              </p>
            </>
          }
        />

        <p>光说不练不够踏实。下面用一个小到能心算的例子，亲眼看看“规律藏在旋钮里”到底是怎么回事。</p>
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="一台只有两个旋钮的奶茶机器">
        <h3>第一步：准备例子（题目 + 正确答案）</h3>
        <p>你开了一家奶茶店，每天早上要决定备多少杯的料。你发现天越热卖得越多，于是记下了五天的数据：</p>
        <DataTable
          no="1-2"
          caption="奶茶店的历史数据：这就是机器要学习的“例子”"
          columns={[
            { key: 'day', label: '日期' },
            { key: 'temp', label: '气温（题目）', align: 'center' },
            { key: 'sold', label: '实际卖出（正确答案）', align: 'center' },
          ]}
          rows={[
            { day: '周一', temp: '20°C', sold: '52 杯' },
            { day: '周二', temp: '25°C', sold: '74 杯' },
            { day: '周三', temp: '30°C', sold: '101 杯' },
            { day: '周四', temp: '35°C', sold: '124 杯' },
            { day: '周五', temp: '28°C', sold: '90 杯' },
          ]}
        />

        <h3>第二步：搭骨架，留旋钮</h3>
        <p>我们不去猜具体的规则，只认定一个<strong>大致的形状</strong>：“气温越高，杯数越多，大概成比例”。写成一个算式：</p>
        <span className="formula">
          杯数 = <em>w</em> × 气温 + <em>b</em>
        </span>
        <p>
          这里 <code>w</code> 和 <code>b</code> 是两个<strong>还没确定的数</strong>，就是机器上的两个旋钮：
          <code>w</code> 管“气温每升高 1 度，多卖几杯”；<code>b</code> 管“整体往上或往下挪多少”，专业名叫<Term id="bias">偏置</Term>。
        </p>
        <Figure no="1-1" caption="一台带两个旋钮的机器：骨架（算式）固定不变，旋钮位置决定输出">
          <KnobMachine />
        </Figure>

        <h3>第三步：试三组旋钮，逐天对答案</h3>
        <p>旋钮拧到不同位置，机器的预测就不同。我们试三组，拿每天的预测和实际销量比一比，括号里是“差了几杯”：</p>
        <DataTable
          no="1-3"
          caption="同一台机器、三组旋钮的对账结果（差几杯 = 预测和实际之差，去掉正负号）"
          highlightRows={[5]}
          columns={[
            { key: 'temp', label: '气温', align: 'center' },
            { key: 'sold', label: '实际', align: 'center' },
            { key: 'a', label: 'A：w=1, b=0', align: 'center' },
            { key: 'b', label: 'B：w=3, b=0', align: 'center' },
            { key: 'c', label: 'C：w=5, b=−50', align: 'center', highlight: true },
          ]}
          rows={[
            { temp: '20', sold: '52', a: '20（差 32）', b: '60（差 8）', c: '50（差 2）' },
            { temp: '25', sold: '74', a: '25（差 49）', b: '75（差 1）', c: '75（差 1）' },
            { temp: '30', sold: '101', a: '30（差 71）', b: '90（差 11）', c: '100（差 1）' },
            { temp: '35', sold: '124', a: '35（差 89）', b: '105（差 19）', c: '125（差 1）' },
            { temp: '28', sold: '90', a: '28（差 62）', b: '84（差 6）', c: '90（差 0）' },
            { temp: '', sold: '平均差', a: '60.6 杯', b: '9.0 杯', c: '1.0 杯' },
          ]}
        />
        <p>
          跟着算一格：C 组遇到 20 度，<code>5 × 20 − 50 = 50</code>，实际 52，差 2 杯。
          五天的差距加起来是 2 + 1 + 1 + 1 + 0 = 5，平均每天差 1 杯。C 组几乎和历史数据严丝合缝。
        </p>

        <MathBoost topic="average" title="“差几杯”为什么要去掉正负号再平均？">
          <p>
            猜少 2 杯是 −2，猜多 2 杯是 +2。如果直接相加会互相抵消成 0，好像“一点没差”。所以先去掉负号（叫<b>绝对值</b>），
            再加起来除以天数（叫<b>平均数</b>），得到“平均每天差几杯”，才能公平地比较三组旋钮。
          </p>
        </MathBoost>

        <h3>第四步：定住旋钮，预测新的一天</h3>
        <p>
          我们把旋钮定在 C 组：w = 5、b = −50。明天预报 32 度，机器算出 <code>5 × 32 − 50 = 110</code>，那就备 110 杯。
        </p>
        <Callout kind="note" title="发生了什么">
          <p>
            “天热多卖”这条规律，我们<strong>一句 if-else 都没写</strong>。我们只做了三件事：搭骨架、给例子、挑出和例子最吻合的旋钮位置。
            规律就藏在 “w = 5、b = −50” 这两个数字里。
          </p>
        </Callout>
        <Figure no="1-2" caption="传统编程：人定规律；机器学习：人定骨架，数据定旋钮">
          <TwoWays />
        </Figure>

        <h3>第五步：放大到大模型</h3>
        <p>接龙机器和奶茶机器是同一种东西，只是尺寸天差地别：</p>
        <Figure no="1-3" caption="同一个思路的两个尺寸">
          <div className="space-y-4">
            <StepFlow
              steps={[
                { label: '气温 30°C', sub: '1 个数字' },
                { label: '奶茶模型', sub: '2 个旋钮', color: 'var(--green)' },
                { label: '≈ 100 杯', sub: '1 个数字' },
              ]}
            />
            <StepFlow
              steps={[
                { label: '“今天天气很”', sub: '一串文字' },
                { label: '大语言模型', sub: '几十亿个旋钮', color: 'var(--brand)' },
                { label: '“好”', sub: '下一个字' },
              ]}
            />
          </div>
        </Figure>
        <DataTable
          no="1-4"
          caption="规模对比"
          columns={[
            { key: 'k', label: '', nowrap: true },
            { key: 'milk', label: '奶茶模型' },
            { key: 'llm', label: '大语言模型' },
          ]}
          rows={[
            { k: '骨架', milk: 'w × 气温 + b', llm: '一条六站流水线（第 4～9 节逐站拆开）' },
            { k: '旋钮数量', milk: '2 个', llm: '70 亿（7B）、700 亿（70B）甚至更多' },
            { k: '练习用的例子', milk: '5 天的销量', llm: '上万亿字的网页、书籍、代码' },
            { k: '怎么找最好的旋钮', milk: '我们手动试了 3 组', llm: '？？？（下一节揭晓）' },
          ]}
        />
        <p>
          为什么需要这么多旋钮？奶茶店的规律只有一条“天热多卖”，2 个旋钮就够表达；
          语言里的规律多到数不清——语法、常识、语气、上下文、各行各业的知识……<strong>每个旋钮只能承担一点点规律，规律越多，旋钮就要越多。</strong>
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="把“试三组旋钮、逐天对账”写成代码">
        <p>下面这段代码做的事，和表 1-3 一模一样：挨个试三组旋钮，每组都逐天对答案，最后算出平均差，再用最好的一组预测明天。</p>
        <CodeBlock
          title="奶茶机器：试旋钮、对答案、做预测"
          code={`
temperatures = [20, 25, 30, 35, 28]            # 输入：五天的气温
cups_sold = [52, 74, 101, 124, 90]             # 正确答案：这五天实际卖出的杯数
knob_settings = [[1, 0], [3, 0], [5, -50]]     # 准备试的三组旋钮位置，每组是 [w, b]
def machine(temperature, w, b):                # 带旋钮的机器：骨架固定，旋钮从外面传进来
    return w * temperature + b                 # 骨架只有一句算术：w 乘气温，再加 b
for knob in knob_settings:                     # 挨个试每一组旋钮
    w = knob[0]                                # 取出这一组的旋钮 w
    b = knob[1]                                # 取出这一组的旋钮 b
    print("试旋钮 w =", w, " b =", b)            # 打印：现在试的是哪一组
    total_gap = 0                              # 总账本：猜的和实际一共差了多少杯
    for day in range(len(temperatures)):       # 把五天的数据逐天拿出来对答案
        guess = machine(temperatures[day], w, b)   # 机器猜这一天能卖几杯
        gap = abs(guess - cups_sold[day])      # 和实际差几杯（abs 去掉负号，只看差多远）
        total_gap = total_gap + gap            # 把这一天的差距记进总账
        print("   ", temperatures[day], "度：猜", guess, "实际", cups_sold[day], "差", gap)  # 打印逐天的对账
    average_gap = total_gap / len(temperatures)    # 总差距 ÷ 5 天 = 平均每天差几杯
    print("   → 平均每天差", average_gap, "杯")    # 打印这组旋钮的成绩
best_w = 5                                     # 第三组平均差最小，把它定住
best_b = -50                                   # （定住旋钮 = 这台机器“学好了”）
print("明天 32 度，建议备货", machine(32, best_w, best_b), "杯")  # 用定住的旋钮预测新的一天
`}
          output={`
试旋钮 w = 1  b = 0
    20 度：猜 20 实际 52 差 32
    25 度：猜 25 实际 74 差 49
    30 度：猜 30 实际 101 差 71
    35 度：猜 35 实际 124 差 89
    28 度：猜 28 实际 90 差 62
   → 平均每天差 60.6 杯
试旋钮 w = 3  b = 0
    20 度：猜 60 实际 52 差 8
    25 度：猜 75 实际 74 差 1
    30 度：猜 90 实际 101 差 11
    35 度：猜 105 实际 124 差 19
    28 度：猜 84 实际 90 差 6
   → 平均每天差 9.0 杯
试旋钮 w = 5  b = -50
    20 度：猜 50 实际 52 差 2
    25 度：猜 75 实际 74 差 1
    30 度：猜 100 实际 101 差 1
    35 度：猜 125 实际 124 差 1
    28 度：猜 90 实际 90 差 0
   → 平均每天差 1.0 杯
明天 32 度，建议备货 110 杯
`}
        />
        <p>
          注意第 4～5 行：<code>machine</code> 函数本身<strong>从头到尾没变过</strong>，变的只是传进去的 <code>w</code> 和 <code>b</code>。
          这正是“模型 = 固定的骨架，参数 = 可调的旋钮”在代码里的样子。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="以后看到这些词，你就知道在说奶茶机">
        <JargonTable
          rows={[
            { term: '规则系统 Rule-based System', plain: '人想好规律，写成 if-else，电脑照章执行', step: '一 · 规则版接龙程序' },
            { term: '机器学习 Machine Learning', plain: '人搭骨架、给例子，电脑自己把旋钮拧对', step: '二 · 一句话讲透' },
            { term: '模型 Model', plain: '带旋钮的计算骨架', step: '三 · 图 1-1 整台机器' },
            { term: '参数 Parameter / 权重 Weight', plain: '旋钮；内存里一个个可调的小数', step: '三 · 旋钮 w 和 b' },
            { term: '偏置 Bias', plain: '不跟输入相乘、直接加上去的那个旋钮', step: '三 · 算式里的 + b' },
            { term: '线性模型', formula: 'y = wx + b', plain: '“杯数 = w × 气温 + b”的论文写法：x 是输入，y 是输出', step: '三 · 第二步的算式' },
            { term: 'θ（theta）', formula: 'f(x; θ)', plain: '所有旋钮的统称；f(x; θ) 读作“旋钮为 θ 的机器，输入 x”', step: '四 · machine(temperature, w, b)' },
            { term: '训练数据 Training Data', plain: '一堆“题目 + 正确答案”', step: '三 · 表 1-2' },
            { term: '7B / 70B', plain: 'B = Billion = 十亿；7B 就是约 70 亿个旋钮', step: '三 · 表 1-4' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="用两句话讲给朋友听">
        <Feynman
          items={[
            {
              q: '朋友问：“机器学习和普通编程到底有啥区别？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  普通编程是人先想好规则、写成 if-else，电脑照着做；机器学习是人只搭一个带旋钮的计算骨架，再给它大量“题目 + 答案”，
                  让电脑把旋钮拧到和例子最吻合的位置。规律不是人写进去的，而是藏在拧好的旋钮数字里。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '机器学习就是电脑“自己会思考”了。',
                  right: '电脑做的只是“找一组让预测和例子最吻合的数字”。奶茶机学会“天热多卖”，靠的是 w = 5 这个数，而不是它理解了“热”。',
                },
              ],
            },
            {
              q: '新闻说某模型有“70 亿参数”。这 70 亿个参数里存的是什么？是它读过的原文吗？',
              answer: (
                <p>
                  存的是 70 亿个小数，也就是 70 亿个旋钮的位置。它们不是原文，而是从海量例子里“压缩”出来的规律。
                  就像奶茶机里只存了 w = 5、b = −50 两个数，五天的原始数据并没有存进去，训练完就可以扔掉。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '模型里装着一个大数据库，回答问题时去里面查。',
                  right: '模型里只有旋钮数字和固定的计算步骤，回答是现场算出来的，不是查出来的。',
                },
                {
                  wrong: '“参数”就是我在 AI 产品里能调的那些设置。',
                  right: '产品里的“温度”等选项是使用时的开关（第 9 节）；这里的参数是模型内部的旋钮，训练好以后就固定了，普通用户碰不到。',
                },
              ],
            },
            {
              q: '为什么不能干脆雇一万个程序员，把语言规则写全？',
              answer: (
                <p>
                  一是写不完：5 个字的开头就有约 52 亿亿种组合；二是规则会互相打架：“很”后面接“好”还是“大”，取决于前面有没有“雨”，
                  而“雨停了”又会翻转结论。规则之间的组合和例外无穷无尽，人手再多也追不上。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '规则写不完，只是因为人手或时间不够。',
                  right: '根本问题是规则之间互相纠缠、例外套例外。这正是要让机器从例子里自己“拧”出规律的原因。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
