import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, PipelineDiagram, Term, TokenChip,
} from '../components/content'
import { href } from '../lib/router'

/* ═══════════════════════════════════════════════════════
 * 第 4 节　大模型的本质：超级文字接龙机
 * 因果链：工具造好了，但“一个任务一台机器”又贵又笨
 *        → 万能任务：猜下一个字（输入法联想的超级版）
 *        → 一步 = 概率表；整段 = 自回归循环
 *        → 所有任务都能改写成接龙；想接对就被迫学会语法、常识、推理；练习题免费
 *        → 打开机箱：六站流水线，后面 5 节逐站拆
 * ═══════════════════════════════════════════════════════ */

/** 图 4-1：候选字概率条 */
function ProbBars() {
  const data: [string, number][] = [
    ['好', 62],
    ['热', 15],
    ['冷', 10],
    ['不', 5],
    ['差', 3],
    ['其他几万个字', 5],
  ]
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-5 flex items-center justify-center gap-1.5">
        <TokenChip text="今天" tone={1} size="lg" />
        <TokenChip text="天气" tone={2} size="lg" />
        <TokenChip text="很" tone={3} size="lg" />
        <span className="rounded-md border-2 border-dashed border-ink-3/60 px-3 py-0.5 text-lg font-bold text-ink-3">？</span>
      </div>
      <div className="space-y-2">
        {data.map(([ch, p], i) => (
          <div key={ch} className="flex items-center gap-3 text-[0.9rem]">
            <span className={`w-24 shrink-0 text-right ${i === 0 ? 'font-bold text-ink' : 'text-ink-2'}`}>{ch}</span>
            <div className="h-5 flex-1 overflow-hidden rounded bg-paper-3/70">
              <div
                className="h-full rounded"
                style={{ width: `${p}%`, background: i === 0 ? 'var(--tk-4)' : 'color-mix(in srgb, var(--ink-3) 45%, transparent)' }}
              />
            </div>
            <span className="w-12 shrink-0 text-right font-mono text-ink-2">{(p / 100).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-center text-xs text-ink-3">所有候选字的概率加起来 = 1.00</div>
    </div>
  )
}

/** 图 4-2：自回归——一个字一个字往外蹦 */
function GrowingText() {
  const answer = ['好', '，', '出', '去', '玩', '[结束]']
  return (
    <div className="mx-auto max-w-xl space-y-2">
      {answer.map((ch, i) => (
        <div key={i} className="flex items-center gap-2.5">
          <span className="w-12 shrink-0 text-right text-xs text-ink-3">第 {i + 1} 步</span>
          <span className="flex flex-wrap items-center gap-1">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
            {answer.slice(0, i).map((c, j) => (
              <TokenChip key={j} text={c} size="sm" />
            ))}
          </span>
          <span className="text-ink-3">→</span>
          {ch === '[结束]' ? (
            <span className="rounded bg-paper-3 px-1.5 text-[0.8rem] text-ink-3">[结束]</span>
          ) : (
            <TokenChip text={ch} tone={4} size="sm" />
          )}
        </div>
      ))}
    </div>
  )
}

/** 图 4-3：聊天剧本 */
function ChatScript() {
  return (
    <div className="mx-auto max-w-lg font-mono text-[0.88rem] leading-[1.9]">
      <div className="rounded-lg border border-line bg-paper-2 px-4 py-3">
        <div className="text-ink-3">以下是用户和 AI 助手的对话。</div>
        <div>
          <span className="text-ink-3">用户：</span>
          <span className="text-ink">今天天气很好，适合干什么？</span>
          <span className="ml-2 rounded bg-brand-soft px-1 text-[0.72rem] text-brand">你只打了这一句</span>
        </div>
        <div>
          <span className="text-ink-3">助手：</span>
          <span className="rounded border-2 border-dashed border-rose/70 px-2 text-rose">← 模型从这里开始接龙</span>
        </div>
      </div>
    </div>
  )
}

export default function Chapter04() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="一个任务造一台机器，又贵又笨">
        <p>
          第一篇我们备齐了工具：带旋钮的机器（第 1 节）、拧旋钮的方法（第 2 节）、能拼出任意形状的神经网络（第 3 节）。
          现在要用它们造一个“什么都会”的 AI：能聊天、能翻译、能写代码、能写总结。
        </p>
        <p>按照第一篇的思路，每件事都要“搭骨架 + 准备题目和答案 + 拧旋钮”。十年前的 AI 工程师确实就是这么干的——<strong>一个任务造一台机器</strong>：</p>
        <DataTable
          no="4-1"
          caption="“一个任务一台机器”的老路子"
          columns={[
            { key: 'task', label: '任务', nowrap: true },
            { key: 'data', label: '需要人工专门准备的例子' },
            { key: 'model', label: '专门的机器', nowrap: true },
          ]}
          rows={[
            { task: '翻译', data: '几百万对“中文句子 ↔ 英文句子”', model: '翻译机' },
            { task: '聊天', data: '大量人工整理的对话', model: '聊天机' },
            { task: '写总结', data: '“长文章 → 人写的摘要”', model: '摘要机' },
            { task: '判断好评差评', data: '人工给每条评论标上“好 / 差”', model: '情感判断机' },
            { task: '第 101 个新任务', data: '……又得从头准备', model: '……又得从头造' },
          ]}
        />
        <p>这条路有三个要命的问题：</p>
        <ul>
          <li><b>贵：</b>每个任务都要人工准备成套的“题目 + 答案”，动辄几百万条；</li>
          <li><b>不通用：</b>新任务一来，又得从零开始；</li>
          <li><b>知识不共享：</b>翻译机学会了“北京是中国的首都”，聊天机却完全不知道，每台机器都得重新学一遍世界。</li>
        </ul>
        <Callout kind="problem" title="卡点总结">
          <p>
            我们需要一个<strong>万能任务</strong>：只要把它练到极致，就顺带学会其他所有任务；而且练习用的题目和答案<strong>不用人工准备</strong>，到处都是。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="大模型 = 一台超级文字接龙机">
        <OneLiner>
          <strong>
            <Term id="llm">大语言模型</Term>就是一台用海量文字练出来的“下一个字预测机”：输入一段文字，输出“下一个字是谁”的概率表；
            挑一个字接到末尾，再猜下一个。
          </strong>
          一整段回答，就是这样一个字一个字接出来的。
        </OneLiner>

        <Analogy
          title="手机输入法的联想词"
          scene={
            <>
              <p>
                你在手机上打“今天天气”，候选栏立刻冒出“很好 / 不错 / 怎么样”。你点一个，它又马上给出下一批候选。
                如果你一直点第一个候选，手机也能“自己写”出一句话来。
              </p>
              <p>大模型做的是同一件事：看着前面的字，给出“下一个字”的候选和可能性，挑一个接上，再继续。</p>
            </>
          }
          limit={
            <>
              <p>
                输入法主要看你最后打的一两个词，查的是“哪些词常挨在一起”的统计表；大模型能回头看前面几千上万字的上下文（第 7、12 节），
                并且在几十亿个旋钮里压缩了语法、常识和推理能力。所以输入法连不成一篇通顺的文章，大模型可以。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，大模型每一步的输出就是一个“候选字 → 概率”的字典，比如
                <code>{'{"好": 0.62, "热": 0.15, "冷": 0.10, …}'}</code>，词表里几万个候选字的概率加起来正好等于 1。
                这些概率是几十亿个旋钮现场算出来的，不是查表查出来的。
              </p>
            </>
          }
        />
        <MathBoost topic="probability" title="概率：0.62 就是 62%">
          <p>
            概率是 0 到 1 之间的数，表示“有多大可能”。0.62 就是 62%。所有可能的候选字，概率加起来正好是 1（100%）。
            概率最高不等于“一定选它”：天气预报说降水概率 62%，也有 38% 的可能不下雨。
          </p>
        </MathBoost>
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="跟着“今天天气很”走一遍接龙">
        <h3>第一步：给所有候选字打概率</h3>
        <p>把“今天天气很”交给大模型，它不会直接甩出一个字，而是先给词表里<strong>每一个</strong>可能的字都算出一个概率：</p>
        <Figure no="4-1" caption="接龙的一步：输入一段文字，输出“下一个字”的概率表">
          <ProbBars />
        </Figure>
        <p>
          “好”的概率最高（0.62），但“热”“冷”也说得通。模型最后从中挑一个说出口，通常挑概率高的，但不一定每次都挑第一名，
          这就是“同一个问题问两次，回答不太一样”的原因（第 9 节细讲）。
        </p>
        <p className="text-[0.93rem] text-ink-3">
          严格地说，模型一次猜的不是“字”，而是一个叫 <Term id="token">Token</Term> 的小块，可能是一个字、一个词，也可能是半个英文单词。
          图里“今天”“天气”就各是一个 Token。第 5 节会讲清楚，这一节先把它当成“字”。
        </p>

        <h3>第二步：接到末尾，再猜下一个</h3>
        <p>
          那一整段回答是怎么来的？秘密很简单：<strong>把挑中的字接到末尾，拿“新的整串”再去猜下一个</strong>，如此循环，直到模型猜出一个特殊的“[结束]”记号。
        </p>
        <Figure no="4-2" caption="每一步都把“目前为止的整串”重新交给模型；红色是这一步挑中的字">
          <GrowingText />
        </Figure>
        <p>
          这种“把自己的输出喂回给自己”的方式，专业名叫<Term id="autoregressive">自回归</Term>。你在 AI 聊天界面看到的“打字机效果”，
          <strong>不是为了好看做的动画，它真的就是一个字一个字算出来的</strong>。
        </p>

        <h3>第三步：所有任务，都能改写成接龙</h3>
        <p>关键在于：几乎所有文字任务，都可以改写成“给个开头，接着往下写”。开头铺好了，接出来的内容恰好就是答案：</p>
        <DataTable
          no="4-2"
          caption="不同任务，同一个动作：接着往下写"
          columns={[
            { key: 'task', label: '任务', nowrap: true },
            { key: 'prompt', label: '喂给模型的开头', mono: true },
            { key: 'out', label: '模型接龙接出来的', mono: true, highlight: true },
          ]}
          rows={[
            { task: '常识问答', prompt: '中国的首都是', out: '北京。' },
            { task: '翻译', prompt: '英文：I love you\n中文：', out: '我爱你' },
            { task: '写代码', prompt: '# 计算两个数的和\ndef add(a, b):\n    return', out: ' a + b' },
            { task: '写总结', prompt: '文章：……（一大段）\n一句话总结：', out: '这篇文章讲的是……' },
          ]}
        />
        <p>
          聊天也是一样。你在聊天框里只打了一句话，但 AI 产品在交给模型之前，会<strong>偷偷把它包装成一段“对话剧本”</strong>，
          然后让模型接着写“助手”的台词：
        </p>
        <Figure no="4-3" caption="聊天 = 把你的话包装成剧本，再让模型接龙">
          <ChatScript />
        </Figure>
        <p>
          模型看到“助手：”后面空着，最顺的接法就是写出一段助手的回答。<strong>它并不知道自己在“聊天”，它只是在接龙</strong>，
          只不过这段剧本让“像助手一样回答”成了最顺的接法。
        </p>

        <h3>第四步：想接对，就被迫学会真本事</h3>
        <p>接龙听起来像小孩子的游戏。可看看下面这些题，想接对需要懂什么：</p>
        <DataTable
          no="4-3"
          caption="接龙题看着简单，想全对就得真懂"
          columns={[
            { key: 'q', label: '前文', mono: true },
            { key: 'a', label: '正确的下一个字 / 词', mono: true, highlight: true },
            { key: 'need', label: '要接对，必须懂' },
          ]}
          rows={[
            { q: '今天天气很', a: '好', need: '语法：“很”后面接形容词' },
            { q: '台风登陆了，今天天气很', a: '差', need: '上下文：要回头看到“台风”' },
            { q: '水烧到 100 摄氏度就会', a: '沸腾', need: '世界常识' },
            { q: '小明比小红高，小红比小刚高，最矮的是', a: '小刚', need: '推理' },
            { q: 'def add(a, b):\n    return', a: 'a + b', need: '编程' },
          ]}
        />
        <p>
          这就像语文考试的填空题：题型再简单，想每题都对，就得真正理解内容。模型为了把接龙考好，<strong>被迫把语法、常识、推理都“学”进了旋钮里</strong>。
        </p>
        <p>更妙的是，接龙的练习题<strong>完全不用人工准备</strong>：随便拿一句人类写过的话，遮住后面的字，就是一道现成的题，被遮住的字就是答案。</p>
        <DataTable
          no="4-4"
          caption="一句“今天天气很好”自动拆出 5 道练习题"
          columns={[
            { key: 'q', label: '题目（前面的字）', mono: true },
            { key: 'a', label: '答案（下一个字）', mono: true, align: 'center', highlight: true },
          ]}
          rows={[
            { q: '今', a: '天' },
            { q: '今天', a: '天' },
            { q: '今天天', a: '气' },
            { q: '今天天气', a: '很' },
            { q: '今天天气很', a: '好' },
          ]}
        />
        <p>
          互联网上有上万亿字的网页、书籍和代码，就是取之不尽的练习题。开头的三个问题一并解决：<strong>不用人工标注（不贵）、
          一个任务通吃所有任务（通用）、所有知识练进同一台机器（共享）</strong>。
        </p>

        <h3>打开机箱：六站流水线</h3>
        <p>
          现在我们知道接龙机“对外”做什么了。那它内部怎么算出这张概率表？答案是一条固定的六站流水线，主线例句会依次流过每一站。
          页面顶部的「Token 流过机器」条就是它的缩略版，后面 5 节逐站拆开。
        </p>
        <Figure no="4-4" caption="接龙机内部的六站流水线" wide>
          <PipelineDiagram />
        </Figure>
        <p>每一站都是为了解决上一站留下的问题。这条因果链就是第二篇的路线图：</p>
        <DataTable
          no="4-5"
          caption="第二篇路线图：每一站都在给上一站“打补丁”"
          columns={[
            { key: 'stage', label: '站点', nowrap: true },
            { key: 'problem', label: '如果没有这一站，会卡在哪' },
            { key: 'ch', label: '详解', align: 'center', nowrap: true },
          ]}
          rows={[
            { stage: '② 切词', problem: '电脑只会算数字，根本不认识汉字', ch: <a className="link" href={href.chapter('05')}>第 5 节</a> },
            { stage: '③ 变特征表', problem: '编号只是代号：“猫”是 1001、“狗”是 1002，看不出它俩意思相近', ch: <a className="link" href={href.chapter('06')}>第 6 节</a> },
            { stage: '④ 上下文关联', problem: '每个词孤立地看，分不清“吃苹果”和“买苹果手机”', ch: <a className="link" href={href.chapter('07')}>第 7 节</a> },
            { stage: '⑤ 知识加工', problem: '读懂了句子，却调不出“天气很”后面常接“好”这类常识', ch: <a className="link" href={href.chapter('08')}>第 8 节</a> },
            { stage: '⑥ 猜下一个字', problem: '算了半天是一堆数字，怎么变成一个字说出口？', ch: <a className="link" href={href.chapter('09')}>第 9 节</a> },
          ]}
        />
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="接龙循环：拿概率表 → 挑最大的 → 接到末尾">
        <p>
          为了先看清“循环”本身，我们用一个字典假装模型：给几种开头各配一张概率表。真实的大模型不查表，而是对任何开头都能现场算出概率表，
          但外面这个循环和下面的代码一模一样。
        </p>
        <CodeBlock
          title="自回归接龙（用字典假装模型）"
          code={`
fake_model = {                                       # 假“模型”：给几种开头各配一张概率表
    "今天天气很": {"好": 0.62, "热": 0.15, "冷": 0.10},      # 真模型不查表，而是现场算出概率
    "今天天气很好": {"，": 0.55, "。": 0.30, "啊": 0.15},    # 每张表都是“候选字 → 概率”的字典
    "今天天气很好，": {"出": 0.40, "适": 0.35, "我": 0.25},  # 这里只列出前几名候选
    "今天天气很好，出": {"去": 0.90, "门": 0.10},            # 真实的表里有几万个候选字
    "今天天气很好，出去": {"玩": 0.70, "走": 0.30},          # 最后一张表
}                                                    # 假模型到此结束
text = "今天天气很"                                   # 接龙的开头，也就是你的输入
for step in range(1, 8):                             # 最多接 7 步
    if text not in fake_model:                       # 假模型不认识这个开头了
        print("第", step, "步：没有候选，停止")         # 真模型在这里会猜出一个“结束”记号
        break                                        # 跳出循环
    probabilities = fake_model[text]                 # ① 拿到下一个字的概率表
    best_char = ""                                   # ② 准备找概率最大的字
    best_probability = 0                             #    目前见过的最大概率
    for char in probabilities:                       #    逐个查看候选字
        if probabilities[char] > best_probability:   #    比目前最大的还大？
            best_char = char                         #    记下这个字
            best_probability = probabilities[char]   #    记下它的概率
    print("第", step, "步：", text, "→ 挑中", best_char, best_probability)  # 打印这一步
    text = text + best_char                          # ③ 关键：把挑中的字接到末尾，进入下一轮
print("最终输出：", text)                              # 打印接龙接出来的整句话
`}
          output={`
第 1 步： 今天天气很 → 挑中 好 0.62
第 2 步： 今天天气很好 → 挑中 ， 0.55
第 3 步： 今天天气很好， → 挑中 出 0.4
第 4 步： 今天天气很好，出 → 挑中 去 0.9
第 5 步： 今天天气很好，出去 → 挑中 玩 0.7
第 6 步：没有候选，停止
最终输出： 今天天气很好，出去玩
`}
        />
        <p>
          这张查表只认识写进去的 5 种开头，换一个字就傻眼，和第 1 节的 if-else 一样蠢。真正的大模型，是把 <code>fake_model[text]</code>
          这一行换成“一台带几十亿个旋钮的机器现场计算”，也就是后面 5 节要拆开的流水线。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="“接龙”在论文里叫什么">
        <JargonTable
          rows={[
            { term: '大语言模型 LLM', plain: '参数极多、读过海量文字的文字接龙机', step: '二 · 一句话讲透' },
            { term: '语言模型 Language Model', plain: '会给“下一个字”打概率的模型', step: '三 · 图 4-1' },
            { term: '下一个词预测 Next Token Prediction', plain: '接龙的一步：猜下一个 Token', step: '三 · 第一步' },
            { term: '条件概率', formula: 'P(xₜ | x₁, …, xₜ₋₁)', plain: '“看着前面所有的字，第 t 个字是某某的概率”——就是图 4-1 那张概率表', step: '三 · 图 4-1' },
            { term: '自回归 Autoregressive', plain: '把自己的输出接回输入，循环生成', step: '三 · 图 4-2' },
            { term: '生成 / 解码 Generation / Decoding', plain: '一个字一个字往外接的整个过程', step: '四 · for 循环' },
            { term: '提示词 Prompt', plain: '你喂给模型的开头', step: '三 · 表 4-2' },
            { term: '自监督学习 Self-supervised Learning', plain: '题目和答案都从原文里自动拆出来，不用人工标注', step: '三 · 表 4-4' },
            { term: 'GPT', formula: 'Generative Pre-trained Transformer', plain: '“会生成的 · 预训练过的 · Transformer 骨架”，三个词分别在第 4、10、8 节讲', step: '整节' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="用一句“文字接龙”讲清 ChatGPT">
        <Feynman
          items={[
            {
              q: '朋友问：“ChatGPT 是怎么回答问题的？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  它本质上是一台文字接龙机：把你的问题包装成一段“对话剧本”，然后一次只猜下一个字最可能是什么，猜出来就接到末尾再猜下一个。
                  它之所以接得像模像样，是因为用上万亿字练过接龙，把语法、常识和推理都压缩进了几十亿个旋钮里。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'AI 是先在网上搜到答案，再整理给我。',
                  right: '普通的大模型回答时并不联网，而是凭旋钮里的规律现场一个字一个字生成（接了搜索工具的除外，第 14、15 节讲）。所以它能写出从没出现过的句子，也会编出不存在的事。',
                },
              ],
            },
            {
              q: '“只会猜下一个字”的模型，凭什么能翻译、写代码？',
              answer: (
                <p>
                  因为翻译、写代码都能改写成“给个开头，接着往下写”：开头写“英文：I love you 中文：”，最顺的接法就是“我爱你”。
                  而要在海量文字上把接龙接对，模型就被迫学会了语言、常识和编程规律。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '“只会接龙”说明它很笨，没有真本事。',
                  right: '“接龙”描述的是它的工作方式，不是能力上限。表 4-3 说明了：想把接龙做到极致，就必须掌握语法、常识和推理。',
                },
              ],
            },
            {
              q: 'AI 回答时那种一个字一个字蹦出来的“打字机效果”，是为了好看做的动画吗？',
              answer: (
                <p>
                  不是。自回归生成本来就是一个字一个字算的：算出第 1 个字，接上去才能算第 2 个。产品只是把每一步的结果立刻显示出来，
                  免得你干等它算完整段。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'AI 先在心里想好整段话，再一次性写出来。',
                  right: '每一步它只决定下一个字。写第 1 个字的时候，它并没有打好整篇草稿。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
