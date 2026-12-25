import { MAIN_TOKENS, ANSWER_TOKEN } from '../data/pipeline'
import { PipelineDiagram, TokenChip } from '../components/Pipeline'
import { Callout, DataTable, Figure, StepFlow, Term } from '../components/content'
import { href } from '../lib/router'
import { BackToChapter } from '../components/BackToChapter'

/** 常驻页：一页看懂 LLM 全景图 */
export default function Overview() {
  return (
    <article>
      <header className="mb-8">
        <div className="text-sm text-ink-3">常驻页 · 随时回来对照</div>
        <h1 className="mt-2 font-serif text-[2.05rem] font-bold leading-snug text-ink">一页看懂 LLM 全景图</h1>
        <p className="mt-2 text-lg text-ink-2">迷路的时候回到这一页：你现在学的零件，在整台机器的哪个位置？</p>
      </header>

      <div className="book">
        <h2 id="one-line">一句话版本</h2>
        <p>
          大语言模型（<Term id="llm">LLM</Term>）是一台<strong>超级文字接龙机</strong>：给它一段文字，它只做一件事——猜紧接着的下一个字；然后把猜出的字接上去，再猜下一个……如此循环，一段回答就“蹦”出来了。
        </p>
        <Figure caption="全书主线：输入“今天天气很”，接龙机算出下一个字“好”。每个词的颜色全书固定">
          <StepFlow
            steps={[
              { label: <span className="flex gap-1">{MAIN_TOKENS.map((t) => <TokenChip key={t.text} text={t.text} tone={t.tone} />)}</span>, sub: '你的输入' },
              { label: '🧩 文字接龙机', sub: '几十亿个旋钮', color: 'var(--brand)' },
              { label: <TokenChip text={ANSWER_TOKEN.text} tone={ANSWER_TOKEN.tone} />, sub: '猜出的下一个字' },
            ]}
          />
        </Figure>

        <h2 id="pipeline">打开机箱：六站流水线</h2>
        <p>把接龙机拆开，里面是一条固定的流水线。每一站对应第二篇的一节课，读到哪一节，页面顶部的「Token 流过机器」条就会点亮哪一站。</p>
        <Figure caption="六站流水线：每张卡片里的等宽字，是主线例句流到这一站时的样子" wide>
          <PipelineDiagram />
        </Figure>

        <h2 id="shapes">主线例句的“变形记”</h2>
        <p>同一句话，在流水线里会不断换“形态”。下面这张表是全书的骨架，建议收藏：</p>
        <DataTable
          columns={[
            { key: 'stage', label: '站点', nowrap: true },
            { key: 'data', label: '“今天天气很”此时长什么样', mono: true },
            { key: 'py', label: '用 Python 想象' },
          ]}
          rows={[
            { stage: '① 输入文字', data: '"今天天气很"', py: '一个字符串 str' },
            { stage: '② 切词', data: '[1234, 5678, 90]', py: '一个整数列表' },
            { stage: '③ 变特征表', data: '[[0.0, 1.0, 0.0, 0.0],\n [1.0, 0.2, 0.0, 0.0],\n [0.0, 0.0, 0.0, 1.0]]', py: '列表套列表：每个词一排数字' },
            { stage: '④ 上下文关联', data: '“很” → [0.6, 0.32, 0.0, 1.2]', py: '还是列表套列表，数字吸收了上下文' },
            { stage: '⑤ 知识加工 ×N层', data: '“很” → [0.6, 0.32, 0.0, 1.2, 2.0, 0.8]', py: '在 for 循环里重复 ④⑤' },
            { stage: '⑥ 猜下一个字', data: '{"好": 0.62, "热": 0.15, "冷": 0.10, …}', py: '一个字典：候选字 → 概率' },
          ]}
          caption="这些数字就是第 5～9 节一站站手算出来的教学数字（真实模型每排有几千个数）"
        />

        <h2 id="two-times">两个时间段：学习时 vs 使用时</h2>
        <DataTable
          columns={[
            { key: 'k', label: '' },
            { key: 'train', label: '训练（学习时）' },
            { key: 'infer', label: '推理（使用时）' },
          ]}
          rows={[
            { k: '旋钮', train: '一直在调', infer: '固定不动' },
            { k: '在做什么', train: '猜 → 对答案 → 拧旋钮，循环亿万次', infer: '只猜，不对答案' },
            { k: '谁在做', train: 'AI 公司，用成千上万张显卡跑几个月', infer: '你每次和 AI 聊天' },
            { k: '详见', train: <a className="link" href={href.chapter('02')}>第 2 节</a>, infer: <a className="link" href={href.chapter('04')}>第 4 节</a> },
          ]}
        />

        <h2 id="growth">模型的成长与能力边界</h2>
        <Figure caption={<>成长三部曲详见 <a className="link" href={href.chapter('10')}>第 10 节</a>；为什么会编瞎话（幻觉）见 <a className="link" href={href.chapter('11')}>第 11 节</a>；7B/70B 与上下文窗口上限见 <a className="link" href={href.chapter('12')}>第 12 节</a></>}>
          <StepFlow
            steps={[
              { label: '预训练', sub: '博览群书：攒下知识' },
              { label: '微调 SFT', sub: '刷示范卷：学会答题' },
              { label: '对齐 RLHF', sub: '学分寸：有用又守底线', color: 'var(--brand)' },
            ]}
          />
        </Figure>

        <h2 id="apps">应用层：都在流水线的“外面”做文章</h2>
        <p>第四篇讲的三种实战手段，都没有改动机器内部的旋钮，而是在第 ① 站和第 ⑥ 站外面搭系统：</p>
        <DataTable
          columns={[
            { key: 'name', label: '技巧', nowrap: true },
            { key: 'where', label: '动了哪里', nowrap: true },
            { key: 'plain', label: '一句话' },
            { key: 'ch', label: '详解', align: 'center', nowrap: true },
          ]}
          rows={[
            { name: 'Prompt 提示词', where: '① 输入', plain: '把接龙的前文轨道铺好，或借输出框当草稿纸', ch: <a className="link" href={href.chapter('13')}>第 13 节</a> },
            { name: 'RAG 外挂知识库', where: '① 输入之前', plain: '先用词向量点积搜出相关段落塞进输入，闭卷变开卷', ch: <a className="link" href={href.chapter('14')}>第 14 节</a> },
            { name: 'Tool Calling / Agent', where: '⑥ 输出 → ① 输入', plain: '模型递调用纸条，外部程序真执行并把结果拼回输入循环', ch: <a className="link" href={href.chapter('15')}>第 15 节</a> },
          ]}
        />

        <Callout kind="note" title="怎么使用这一页">
          <p>每学完一节，回到这里找到它的位置，问自己：“这一站的输入是什么形态？输出变成了什么形态？它解决了前一站留下的什么问题？”三个问题答得上来，这一节就真懂了。</p>
        </Callout>
      </div>
      <BackToChapter />
    </article>
  )
}
