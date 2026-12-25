import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term,
} from '../components/content'
import { href } from '../lib/router'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 11 节　为什么 AI 会一本正经胡说八道
 * 因果链：三部曲练出的助手语气专业，却会编出假论文、假人名
 *        → 幻觉不是 bug，是“按通顺度接龙”的天性
 *        → 三大根源：① 通顺≠真实 ② 万亿字压进旋钮必有模糊细节 ③ 自回归将错就错滚雪球
 *        → 加上对齐练出的“自信专家腔”，骗人更难察觉 → 引出防幻觉对策与 RAG
 * ═══════════════════════════════════════════════════════ */

/** 图 11-1：有损压缩——整座图书馆压进固定数量的旋钮 */
function LossyCompression() {
  return (
    <svg viewBox="0 0 600 190" className="mx-auto block w-full max-w-[600px]" role="img" aria-label="几万亿字语料有损压缩进几十亿个旋钮：高频清晰，冷门模糊">
      <defs>
        <marker id="arr11" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      <rect x={8} y={24} width={186} height={142} rx={12} fill="var(--paper-2)" stroke="var(--line)" strokeWidth={2} />
      <text x={101} y={54} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={700}>训练语料</text>
      <text x={101} y={78} textAnchor="middle" fill="var(--brand)" fontSize={15} fontFamily="monospace" fontWeight={700}>~10 万亿 Token</text>
      <text x={101} y={104} textAnchor="middle" fill="var(--ink-2)" fontSize={11.5}>高频常识（出现百万次）</text>
      <text x={101} y={126} textAnchor="middle" fill="var(--ink-3)" fontSize={11.5}>冷门人名/页码（仅 1 次）</text>
      <text x={101} y={148} textAnchor="middle" fill="var(--ink-3)" fontSize={11}>训练完原文全部扔掉</text>

      <line x1={198} y1={95} x2={246} y2={95} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr11)" />
      <text x={222} y={84} textAnchor="middle" fill="var(--amber)" fontSize={11.5} fontWeight={700}>硬挤进</text>

      <rect x={250} y={40} width={140} height={110} rx={14} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth={2.4} />
      <text x={320} y={74} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={700}>模型旋钮</text>
      <text x={320} y={98} textAnchor="middle" fill="var(--brand)" fontSize={15} fontFamily="monospace" fontWeight={700}>70 亿个小数</text>
      <text x={320} y={124} textAnchor="middle" fill="var(--ink-3)" fontSize={11.5}>没有原文数据库可查</text>

      <line x1={396} y1={70} x2={436} y2={56} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr11)" />
      <line x1={396} y1={120} x2={436} y2={134} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr11)" />

      <rect x={442} y={24} width={146} height={58} rx={10} fill="var(--card)" stroke="var(--green)" strokeWidth={2} />
      <text x={515} y={48} textAnchor="middle" fill="var(--green)" fontSize={13} fontWeight={700}>高频常识：刻得很深</text>
      <text x={515} y={68} textAnchor="middle" fill="var(--ink-2)" fontSize={12}>中国首都 → 北京 ✅</text>

      <rect x={442} y={108} width={146} height={58} rx={10} fill="var(--card)" stroke="var(--rose)" strokeWidth={2} />
      <text x={515} y={132} textAnchor="middle" fill="var(--rose)" fontSize={13} fontWeight={700}>冷门细节：糊成一片</text>
      <text x={515} y={152} textAnchor="middle" fill="var(--ink-2)" fontSize={12}>按常见套路拼个假名 ❌</text>
    </svg>
  )
}

/** 图 11-2：自回归“将错就错”滚雪球 */
function SnowballSteps() {
  const steps = [
    { step: '第 1 步', ctx: '清河县1998年县志主编是', pick: '王', p: '0.28', note: '没记准真名，“主编是”后接大姓“王”最顺' },
    { step: '第 2 步', ctx: '……县志主编是王', pick: '建国', p: '0.34', note: '“王”已成既定前文！90 年代叫“王建国”最顺' },
    { step: '第 3 步', ctx: '……县志主编是王建国', pick: '，曾任县文化馆馆长。', p: '0.41', note: '顺着假名字继续圆出体面履历，越看越像真的' },
  ]
  return (
    <div className="space-y-2.5">
      {steps.map((s) => (
        <div key={s.step} className="rounded-xl border border-line bg-card px-4 py-3 text-[0.88rem]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-paper-3 px-2 py-0.5 font-mono text-xs text-ink-2">{s.step}</span>
            <span className="font-mono text-ink-2">{s.ctx}</span>
            <span className="text-ink-3">→</span>
            <span style={cv('var(--rose)')} className="c-tint rounded border px-2 py-0.5 font-mono font-bold text-ink">
              {s.pick}
            </span>
            <span className="font-mono text-xs text-ink-3">（局部概率 {s.p}）</span>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">↳ {s.note}</div>
        </div>
      ))}
    </div>
  )
}

export default function Chapter11() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="格式完美、语气笃定，结果一查全是不存在的假货">
        <p>
          经过上一节的三部曲调教，AI 助手说话已经非常像一位博学又耐心的专家。直到有一天，你让它帮忙查几个具体细节，诡异的事情发生了：
        </p>
        <DataTable
          no="11-1"
          caption="经典的 AI“一本正经胡说八道”现场"
          columns={[
            { key: 'ask', label: '你的提问' },
            { key: 'ai', label: 'AI 给出的回答（节选）' },
            { key: 'truth', label: '去真实世界核实的结果' },
          ]}
          rows={[
            {
              ask: '请推荐 3 篇关于“奶茶消费与气温关系”的经济学论文，附上作者和年份。',
              ai: '《气温波动对城市现制茶饮需求的影响》，张明远、李思涵，《消费经济研究》2021 年第 4 期……',
              truth: '期刊名听着很真，学者名字很像那么回事，但知网上根本没有这篇论文',
            },
            {
              ask: '林黛玉倒拔垂杨柳是在《红楼梦》第几回？',
              ai: '出现在《红楼梦》第二十七回，黛玉在潇湘馆外见杨柳挡路，遂运力拔起……',
              truth: '把鲁智深的事迹无缝嫁接到了潇湘馆，连回目和场景都编得有鼻子有眼',
            },
            {
              ask: 'Python 标准库 string 里用来统计中文笔画数的函数叫什么？',
              ai: '可以使用 string.count_strokes(text) 函数，直接传入字符串即可返回总笔画……',
              truth: 'Python 标准库里压根没有这个函数，跑起来直接报错',
            },
          ]}
        />
        <p>
          这种现象在 AI 圈子里有个专门的名字，叫<Term id="hallucination">幻觉</Term>。最让人头疼的不是它答错，而是它<strong>编得太像真的</strong>——
          格式工整、逻辑自洽、半点犹豫都没有。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            为什么一台读过万卷书、还做过“诚实对齐”的机器，会凭空捏造论文、法条和函数名？这是程序员没修好的 bug，还是接龙机骨子里自带的毛病？
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="它的天职是“接得像人话”，不是“去档案室核对真假”">
        <OneLiner>
          <strong>
            幻觉不是程序故障，而是文字接龙机的天性：第 ⑥ 站挑选下一个字的标准从来都是“在语境里读起来最通顺、最像人话”，而不是“在现实世界里发生过”。
          </strong>
          当旋钮里没记准某个冷门事实时，它依然会按常见搭配拼出一个“看起来最像答案”的假答案。
        </OneLiner>

        <Analogy
          title="闭卷默写古诗时硬凑下一句的学生"
          scene={
            <>
              <p>
                语文闭卷考默写唐诗。遇到背过一百遍的“床前明月光”，学生不假思索写出“疑是地上霜”。
                可下一题是一首只扫过一眼的冷门诗：“山寺钟声远，＿＿＿＿＿。”他根本想不起来原句，但空着肯定没分，于是顺着五言律诗的对仗和常见意象，
                硬凑了一句“<b>江村渔火明</b>”——字数对、平仄顺、意境也特像唐诗，就是诗人压根没写过这一句。
              </p>
            </>
          }
          limit={
            <>
              <p>
                学生硬凑的时候，心里清楚“这句是我瞎编的”，交卷时会心虚；<strong>大模型没有任何“心虚检测器”</strong>。
                无论是背熟的“北京”还是硬凑的假论文标题，走的都是同一条六站流水线——只要符合学术标题的字面套路，编出来的词在局部一样能拿到不错的概率。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，模型内部<strong>没有联网浏览器，也没有原文检索表</strong>（除非外接第 14、15 节的工具），只有第 8 节那几十层 FFN 旋钮。
                旋钮里刻得深的常识，第 ⑥ 站概率高度集中在唯一真答案上；刻得浅的冷门细节，概率分散在一堆“表面格式很搭”的常见词上，抽签一转就编出了瞎话。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="拆开看幻觉诞生的三个齿轮">
        <h3>齿轮一：通顺 ≠ 真实，但机器只认“通顺”</h3>
        <p>把主线例句、高频常识、冷门事实一起摆到第 ⑥ 站出口，对比它们的概率表：</p>
        <DataTable
          no="11-2"
          caption="三种输入走到第 ⑥ 站：同一套概率抽签机制，造就了既能写文章又会编瞎话的一体两面"
          columns={[
            { key: 'type', label: '输入类型', nowrap: true },
            { key: 'in', label: '前文', mono: true },
            { key: 'probs', label: '第 ⑥ 站候选概率（示意）', mono: true },
            { key: 'res', label: '结果' },
          ]}
          rows={[
            {
              type: '日常表达',
              in: '今天天气很',
              probs: '好 0.62 · 热 0.15 · 冷 0.10',
              res: '本来就没有唯一真假，接得通顺就是好句子 ✅',
            },
            {
              type: '高频常识',
              in: '中国的首都是',
              probs: '北京 0.96 · 上海 0.02 · …',
              res: '语料里出现过上百万次，“最顺的接法”恰好等于真实事实 ✅',
            },
            {
              type: '冷门细节',
              in: '清河县1998年县志主编是',
              probs: '王 0.28 · 张 0.25 · 李 0.22',
              res: '真名在语料里没见过，但“主编是”后接常见大姓最顺 → 开始瞎编 ❌',
            },
          ]}
        />
        <p>
          你看，<strong>创造力和幻觉其实是同一个机制的正反面</strong>。你让它“编一个睡前童话”，它能接出世界上从未存在过的奇妙故事，你夸它有创意；
          你问它“1998 年某本冷门县志的主编是谁”，它用一模一样的本事接出一个世界上从未存在过的人名，这就叫幻觉。
        </p>

        <h3>齿轮二：几万亿字硬塞进几十亿旋钮，冷门细节必然糊掉</h3>
        <p>
          第 1 节讲过，训练完之后原始网页和书籍就扔掉了，模型只留下几十亿个小数旋钮。这是一场极高倍率的<strong>有损压缩</strong>：
        </p>
        <Figure no="11-1" caption="就像把整座图书馆缩印到一张明信片上：大标题清清楚楚，角落里的小字必然糊成一片">
          <LossyCompression />
        </Figure>
        <p>
          反复出现几万次的常识（北京是首都、水的沸点、常用 Python 语法），在训练时把旋钮拧了一遍又一遍，印子极深；
          只出现过一两次的冷门页码、长串数字、小众论文标题，早就被其他几万亿字的梯度冲淡了，只留下“论文标题大概长《××对××的影响》这样”的模糊轮廓。
        </p>

        <h3>齿轮三：自回归“将错就错”，越圆越逼真</h3>
        <p>
          更要命的是第 4 节讲过的<Term id="autoregressive">自回归</Term>：模型每吐出一个字，这个字就会立刻拼回第 ① 站，成为下一步板上钉钉的“已知前文”！
        </p>
        <Figure no="11-2" caption="一步抽签蒙错，后面每一步都在努力替前面的假话“圆场”">
          <SnowballSteps />
        </Figure>
        <MathBoost topic="compound-prob" title="一步走偏，步步跑偏">
          <p>
            就算每一步有 0.9（90%）的把握不跑偏，连写 10 步全都不跑偏的概率也只有 <code>0.9¹⁰ ≈ 0.35</code>。而且一旦第 1 步接上了假姓氏“王”或前提错误的提问“林黛玉倒拔垂杨柳”，
            第 7 节的自注意力就会同时盯着“林黛玉”和“倒拔垂杨柳”，拼尽全力把两个不搭界的东西圆成一段看似通顺的故事。
          </p>
        </MathBoost>

        <h3>为什么瞎编的时候，语气还那么自信？</h3>
        <p>
          这恰恰是上一节 SFT 和 RLHF 留下的副作用：人类评委打分时，普遍喜欢条理清晰、语气肯定、引经据典的回答，讨厌吞吞吐吐的“大概也许可能”。
          于是模型把<strong>“专家式的笃定腔调”</strong>当成了拿高分的标准句式固定了下来——哪怕骨子里是在硬蒙，外壳依然是满分的权威口吻。
        </p>

        <h3>怎么防幻觉？四条直接对应原理的实战铁律</h3>
        <DataTable
          no="11-3"
          caption="明白了根源，防幻觉就不用靠祈祷"
          columns={[
            { key: 'way', label: '做法', nowrap: true },
            { key: 'why', label: '对应哪条底层原理' },
          ]}
          rows={[
            {
              way: '① 把参考资料直接贴给它（有据可依）',
              why: '不靠第 ⑤ 站旋钮里的模糊记忆，改让第 ④ 站自注意力直接从眼前的原文里抄答案——这就是第 14 节 RAG 的核心',
            },
            {
              way: '② 明确留台阶：“不确定请直说不知道”',
              why: '在输入端铺好“允许拒答”的轨道，把“我无法核实”的概率抬高，免得它为了迎合你硬编',
            },
            {
              way: '③ 别在提问里带错误前提',
              why: '别问“林黛玉哪一回拔的杨柳”，改问“倒拔垂杨柳是谁的故事”，避免顺着错前提将错就错',
            },
            {
              way: '④ 精确计算、实时事实交给外部工具',
              why: '引文链接、五位数乘法、今日股价，让程序去查证（第 15 节工具调用），绝不让接龙机心算背诵',
            },
          ]}
        />
        <p>
          这四条里最治本的，就是让模型回答时<Term id="grounding">有据可依</Term>——我们会在 <a className="link" href={href.chapter('14')}>第 14 节（RAG）</a> 亲手把它搭出来。
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="18 行代码复现“高频稳准、冷门瞎编还越圆越像”">
        <p>
          下面用一张玩具概率表跑同一个自回归函数 <code>generate_answer</code>：问高频常识时一步命中；问冷门县志主编时，每一步都只是挑了“当前语境最顺的常见搭配”，
          合起来却凭空造出了一位有姓名、有头衔的假人物。
        </p>
        <CodeBlock
          title="幻觉模拟器：每一步都很通顺，拼起来纯属虚构"
          code={`
next_word_table = {                                        # 玩具接龙概率表：只记住“哪种搭配最通顺”
    "中国的首都是": [("北京", 0.96), ("上海", 0.02)],           # 高频常识：训练见过无数次，概率高度集中
    "清河县1998年县志主编是": [("王", 0.28), ("张", 0.25)],     # 冷门事实：没记准，但“主编是”后面接常见姓最顺
    "清河县1998年县志主编是王": [("建国", 0.34), ("伟", 0.22)], # 90 年代语境下最常见的人名搭配
    "清河县1998年县志主编是王建国": [("，曾任文化馆馆长。", 0.41)], # 顺着前面刚编的名字，继续补上体面头衔
}                                                          # 概率表到此结束
def generate_answer(question):                             # 自回归接龙函数：每步挑当前最顺的词往下接
    text = question                                        # 从用户给的开头出发
    while text in next_word_table:                         # 只要还能接着往下配
        top_word = next_word_table[text][0][0]             #   取出排第一的“最顺候选词”
        top_prob = next_word_table[text][0][1]             #   取出它对应的局部概率
        print("  当前前文：", text, "→ 接", top_word, "（局部概率", top_prob, "）")  # 打印每一步
        text = text + top_word                             #   接回末尾！刚编的字立刻变成下一步的“已知事实”
    return text                                            # 返回整句结果
print("1. 问高频常识：")                                     # 测试一：真懂的知识
print("  最终输出：", generate_answer("中国的首都是"))        # 稳稳答对
print("2. 问冷门细节：")                                     # 测试二：没背过的细节
print("  最终输出：", generate_answer("清河县1998年县志主编是"))  # 一本正经编出完整假履历
`}
          output={`
1. 问高频常识：
  当前前文： 中国的首都是 → 接 北京 （局部概率 0.96 ）
  最终输出： 中国的首都是北京
2. 问冷门细节：
  当前前文： 清河县1998年县志主编是 → 接 王 （局部概率 0.28 ）
  当前前文： 清河县1998年县志主编是王 → 接 建国 （局部概率 0.34 ）
  当前前文： 清河县1998年县志主编是王建国 → 接 ，曾任文化馆馆长。 （局部概率 0.41 ）
  最终输出： 清河县1998年县志主编是王建国，曾任文化馆馆长。
`}
        />
        <p>
          盯住第 13 行 <code>text = text + top_word</code>：程序根本分不清拼上去的“王”是查出来的真事实还是瞎蒙的假姓氏，下一轮循环一律把它当成真前文继续往下圆。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="讨论 AI 靠不靠谱时的常见黑话">
        <JargonTable
          rows={[
            { term: '幻觉 Hallucination / 虚构 Confabulation', plain: '模型用极其流畅笃定的语气说出捏造或错误的事实', step: '一 · 表 11-1' },
            { term: '事实性 Factuality', plain: '回答的内容跟真实世界一致不一致（对应“通顺度 Fluency”）', step: '三 · 表 11-2' },
            { term: '参数知识 Parametric Knowledge', plain: '存在第 ⑤ 站旋钮里的“闭卷记忆”，高频准、冷门易糊', step: '三 · 图 11-1' },
            { term: '幻觉滚雪球 Hallucination Snowballing', plain: '前面一步接错，自回归把错字当成既定前文，后面越圆越离谱', step: '三 · 图 11-2' },
            { term: '谄媚 / 迎合 Sycophancy', plain: '因为对齐时讨好人类评委拿高分，用户带了错前提（如林黛玉拔柳）也顺着哄、不反驳', step: '一 · 表 11-1 第二行' },
            { term: '置信度校准 Calibration', plain: '让模型“有几分把握说几分话”，没把握时学会主动说“我不知道”', step: '三 · 表 11-3 ②' },
            { term: '有据可依 / 锚定 Grounding', plain: '把真实参考资料摆进上下文，让回答紧扣资料，不凭空自由发挥', step: '三 · 表 11-3 ①' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="检验一下：你还会被 AI 的笃定语气唬住吗？">
        <Feynman
          items={[
            {
              q: '同事把 AI 生成的一串参考文献直接贴进汇报 PPT，说“你看连期刊号和页码都有，肯定错不了！”你怎么用两句话劝住他？',
              answer: (
                <p>
                  千万先去数据库核对一遍！大模型不是从知网查出来的原文，而是按“学术引用一般长什么样”一个字一个字接龙凑出来的；
                  期刊号和页码越整齐，越可能只是它模仿了论文排版的常见套路，冷门文献极容易整篇都是编的。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '给出的细节越具体（精确到哪一年、第几页、哪个函数名），就越可信。',
                  right: '恰恰相反！旋钮最不擅长精确记住孤立的页码、网址和冷门编号，越是精确的数字和出处，越要亲自核实。',
                },
              ],
            },
            {
              q: '幻觉既然这么讨厌，为什么 AI 公司不干脆写一行代码“把幻觉功能关掉”，等下一代模型出来是不是就彻底没幻觉了？',
              answer: (
                <p>
                  关不掉，因为“写诗编故事的想象力”和“冷门事实瞎编”用的是同一套按概率接龙的底层机制。
                  新一代模型通过更强的训练、学会说“不知道”以及外接搜索（RAG），能让幻觉大幅减少，但只要是闭卷凭旋钮接龙，就不可能绝对零幻觉。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '把温度（Temperature）调成 0，不抽签只选第一名，就不会有幻觉了。',
                  right: '温度调 0 只能消除随机乱抽，但如果冷门问题排第一名的“最顺搭配”本身就是假姓氏“王”（如表 11-2 的 0.28），温度设 0 反而会每次稳定地编出同一个假答案！',
                },
              ],
            },
            {
              q: '那什么任务可以放心用闭卷大模型，什么任务必须加防幻觉措施？',
              answer: (
                <p>
                  润色文字、翻译手里已有的段落、头脑风暴、写常见框架代码（跑一下就能验真假），材料都在眼前或容易检验，闭卷用极爽；
                  查冷门论文法条、严肃医疗法律依据、公司精确规章数据，必须把真资料喂给它或接搜索工具核实。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'AI 既然会编瞎话，那它说的任何话都没法用。',
                  right: '只要分清“让它加工你给的材料”和“让它闭卷背冷门档案”，扬长避短，它依然是极强的效率工具。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
