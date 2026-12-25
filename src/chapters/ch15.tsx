import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip,
} from '../components/content'
import { href } from '../lib/router'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 15 节　Tool Calling 与 Agent：给只会说话的大脑装上手脚和工具（全书收官）
 * 因果链：RAG 只能翻静态旧资料，查不了实时天气、算不准大数、动不了外部系统
 *        → 模型依然只吐文字，但吐出约定格式的“调用申请纸条”；外部宿主程序真去执行函数，再把结果塞回第 ① 站
 *        → 把“想一步 → 调工具 → 看结果 → 再想下一步”串成循环 = Agent
 *        → 用“查北京天气，超 25 度就记备忘买冰美式”走完三轮闭环，最后完成全书 4 篇 15 节大合龙！
 * ═══════════════════════════════════════════════════════ */

/** 图 15-1：把第 ⑥ 站接回第 ① 站——大脑只递纸条，宿主程序真动手 */
function AgentLoopDiagram() {
  return (
    <svg viewBox="0 0 620 245" className="mx-auto block w-full max-w-[620px]" role="img" aria-label="大模型吐出调用纸条，外部宿主程序拦截并调用真实工具，把结果拼回第 1 站继续接龙">
      <defs>
        <marker id="arr15" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      {/* 左：玻璃房里的大脑 */}
      <rect x={16} y={24} width={236} height={196} rx={16} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth={2.4} />
      <text x={134} y={54} textAnchor="middle" fill="var(--brand)" fontSize={14.5} fontWeight={700}>🧠 大语言模型（玻璃房内）</text>
      <text x={134} y={76} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>只会吃进文字、吐出文字</text>
      <rect x={36} y={96} width={196} height={44} rx={9} fill="var(--card)" stroke="var(--line)" />
      <text x={134} y={116} textAnchor="middle" fill="var(--ink)" fontSize={12.5} fontWeight={700}>① 输入：历史账本 + 工具说明书</text>
      <text x={134} y={132} textAnchor="middle" fill="var(--ink-3)" fontSize={11}>流过 ②③④⑤ 站</text>
      <rect x={36} y={158} width={196} height={44} rx={9} fill="var(--card)" stroke="var(--st-output)" strokeWidth={1.8} />
      <text x={134} y={178} textAnchor="middle" fill="var(--st-output)" fontSize={12.5} fontWeight={700}>⑥ 输出：写出一张工具申请纸条</text>
      <text x={134} y={194} textAnchor="middle" fill="var(--ink-2)" fontSize={11} fontFamily="monospace">CALL:get_weather:北京</text>

      {/* 右：外部宿主程序 + 工具世界 */}
      <rect x={348} y={24} width={260} height={196} rx={16} fill="var(--card)" stroke="var(--green)" strokeWidth={2.4} />
      <text x={478} y={54} textAnchor="middle" fill="var(--green)" fontSize={14.5} fontWeight={700}>🦾 外部宿主程序（真实手脚）</text>
      <text x={478} y={76} textAnchor="middle" fill="var(--ink-3)" fontSize={12}>普通 Python/JS 代码，能联网调接口</text>
      <rect x={364} y={98} width={228} height={42} rx={9} fill="var(--paper-2)" stroke="var(--line)" />
      <text x={478} y={124} textAnchor="middle" fill="var(--ink)" fontSize={11.5}>天气接口 · 计算器 · 数据库 · 备忘录</text>
      <rect x={364} y={158} width={228} height={44} rx={9} fill="var(--paper-2)" stroke="var(--green)" />
      <text x={478} y={178} textAnchor="middle" fill="var(--green)" fontSize={12.5} fontWeight={700}>拿到真实执行结果</text>
      <text x={478} y={194} textAnchor="middle" fill="var(--ink-2)" fontSize={11} fontFamily="monospace">北京晴，28°C</text>

      {/* 往返连线 */}
      <line x1={256} y1={180} x2={342} y2={180} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr15)" />
      <text x={300} y={170} textAnchor="middle" fill="var(--st-output)" fontSize={11.5} fontWeight={700}>递出纸条</text>
      <path d="M 344 118 L 258 118" fill="none" stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#arr15)" />
      <text x={300} y={108} textAnchor="middle" fill="var(--green)" fontSize={11.5} fontWeight={700}>结果拼回 ①</text>
    </svg>
  )
}

/** 图 15-2：全书 4 篇 15 节终极大合龙全景图 */
function WholeBookMap() {
  const blocks = [
    {
      part: '第一篇（1～3 节）· 造零件',
      title: '每个站点的底座都是什么？',
      desc: '用带旋钮的算术替代写死规则（第 1 节），靠“猜错算罚分、沿下坡拧旋钮”训练（第 2 节），把简单算术加筛子叠成神经网络（第 3 节）。',
      color: 'var(--slate)',
    },
    {
      part: '第二篇（4～9 节）· 拆流水线',
      title: '“今天天气很”怎么算出“好”？',
      desc: '接龙机（第 4 节）内部走六站：②切词编号（第 5 节）→ ③查特征表（第 6 节）→ ④注意力看上下文（第 7 节）→ ⑤FFN 查知识叠 32 层（第 8 节）→ ⑥Softmax 概率抽签（第 9 节）。',
      color: 'var(--brand)',
    },
    {
      part: '第三篇（10～12 节）· 看成长与边界',
      title: '旋钮怎么练成，天花板在哪？',
      desc: '经历预训练、微调、对齐三部曲（第 10 节）；因按通顺接龙而自带幻觉（第 11 节）；受限于参数显存（7B/70B）与注意力平方暴增的窗口宽度（第 12 节）。',
      color: 'var(--violet)',
    },
    {
      part: '第四篇（13～15 节）· 在机箱外搭系统',
      title: '不动旋钮，怎么发挥十倍威力？',
      desc: '在第 ① 站铺设前文轨道与草稿纸（Prompt，第 13 节）；提问前用点积搜资料开卷考（RAG，第 14 节）；把第 ⑥ 站接回第 ① 站循环调外部工具（Agent，第 15 节）。',
      color: 'var(--green)',
    },
  ]
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {blocks.map((b) => (
        <div key={b.part} style={cv(b.color)} className="c-tint rounded-xl border-2 p-4">
          <div className="c-text text-xs font-bold">{b.part}</div>
          <div className="mt-1 font-bold text-ink">{b.title}</div>
          <p className="mt-1.5 text-[0.85rem] leading-relaxed text-ink-2">{b.desc}</p>
        </div>
      ))}
    </div>
  )
}

export default function Chapter15() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="光会“翻书”和“说话”的大脑，查不了实时天气，也按不下现实世界的按钮">
        <p>
          上一节的 RAG 帮大模型配上了静态资料库。可只要走出书斋进入真实干活的场景，你马上会发现还有三大类任务，光靠翻旧资料和动嘴皮子根本办不成：
        </p>
        <ul>
          <li>
            <b>每秒都在变的实时信息：</b>你问“北京<strong>今天</strong>天气怎么样？”，此刻窗外刚下起太阳雨，任何提前存好的静态文档库里都没有这一秒的气温。
          </li>
          <li>
            <b>一丝不苟的精确计算与代码验证：</b>问它 <code>38479 × 92837</code> 等于多少，按常见搭配接龙极容易算错中间进位；而一个两毛钱的计算器程序一微秒就能算准。
          </li>
          <li>
            <b>真正改变外部世界的动作：</b>“如果今天超过 25 度，帮我在备忘录记一条下午买冰美式，再给行政发封订会议室的邮件”——模型没有手脚，它的第 ⑥ 站出口<strong>除了吐出词表里的 Token 编号，什么也干不了</strong>。
          </li>
        </ul>
        <Callout kind="problem" title="卡点总结">
          <p>
            一台物理上被关在显存里、既没插网线也没接键盘鼠标、从头到尾只会吐文字编号的接龙机，到底怎么才能“联网查天气”“跑计算器”甚至“动手办完一连串差事”？
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="大脑只管递“申请纸条”，外面的普通程序替它跑腿，再把结果塞回输入端">
        <OneLiner>
          <strong>
            <Term id="tool-calling">工具调用（Tool Calling）</Term> = 先在提示词里告诉模型有哪些工具可用；模型需要时就按约定格式吐出一句“申请调用某工具”的文字，
            由外面的普通程序拦截并真去执行，再把结果拼回第 ① 站继续接龙。
          </strong>
          让这个“想一步 → 递纸条调工具 → 看返回结果 → 再决定下一步”自动循环到任务完成，就是<Term id="agent">智能体（Agent）</Term>。
        </OneLiner>

        <Analogy
          title="隔着传话窗口指挥跑腿小哥的军师"
          scene={
            <>
              <p>
                一位足智多谋的军师被关在一间没有手机、没有电脑的密室里，墙上只有一个递纸条的小窗口。屋外站着一位手脚麻利的跑腿小哥，手里有联网手机、计算器和公司系统的钥匙。
              </p>
              <p>
                客户递进问题：“北京今天超 25 度就帮我记条买冰美式的备忘。”军师不瞎猜，先从窗口递出第一张黄纸条：<code>【请查天气：北京】</code>；
                小哥跑去查完手机，递回白纸条：<code>【北京晴，28°C】</code>；军师一看超过 25 度了，又递出第二张黄纸条：<code>【请记备忘：下午买冰美式】</code>；
                等收到小哥<code>【已保存】</code>的回执后，军师才写好给客户的正式答复递出去。
              </p>
            </>
          }
          limit={
            <>
              <p>
                初学者最大的误解就是以为“大模型自己学会上网、自己按了回车键”。<strong>从始至终，大模型连一行代码都没亲自执行过！</strong>
                真正联网、读写数据库、操作浏览器的，全都是模型外面的那段普通程序（叫宿主程序）；模型做的唯一一件事，依然是第 4 节的文字接龙——写出那行格式正确的申请文字。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，它只是在流水线外面套了一个 Python <code>for / while</code> 循环：把<strong>第 ⑥ 站吐出的工具申请文字</strong>拦下来（不直接显示给用户），
                解析出函数名和参数去跑 Python 函数，把拿到的返回值追加到<strong>第 ① 站的历史字符串末尾</strong>，再让接龙机跑下一轮！
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="追踪三轮 Agent 循环，再把全书 15 节课合龙成一张地图">
        <Figure no="15-1" caption="看清分工：左边永远只在做六站文字接龙，右边才是真正碰触外部世界的手脚">
          <AgentLoopDiagram />
        </Figure>

        <h3>一步步看第 ① 站账本在三轮循环里怎么变长</h3>
        <p>
          拿刚才那个两步联动任务做推演：<code>“查北京天气，超过 25 度就帮我记条备忘：下午买冰美式。”</code>
          系统事先在第 ① 站的系统提示词里写明了工具说明书：可用工具有 <code>get_weather(城市)</code> 和 <code>add_memo(内容)</code>，需要调用时请严格输出 <code>CALL:工具名:参数</code>。
        </p>
        <DataTable
          no="15-1"
          caption="一次三轮 Agent 任务的完整账本记录：每一轮工具结果都拼回第 ① 站，供下一轮自注意力读取"
          highlightRows={[2]}
          columns={[
            { key: 'r', label: '轮次', nowrap: true },
            { key: 'in', label: '此刻第 ① 站里新增的已知信息' },
            { key: 'llm', label: '第 ⑥ 站接出的文字', mono: true },
            { key: 'host', label: '外部宿主程序干了什么' },
          ]}
          rows={[
            {
              r: '第 1 轮',
              in: '工具说明书 + 用户原话：“查北京天气，超25度就记备忘……”',
              llm: 'CALL:get_weather:北京',
              host: '发现以 CALL: 开头！拦住不发给用户，真正调用天气接口拿到“北京晴，28°C”，拼回账本',
            },
            {
              r: '第 2 轮',
              in: '追加了“工具结果：北京晴，28°C”（28 > 25，条件满足！）',
              llm: 'CALL:add_memo:下午买冰美式',
              host: '再次拦截！调用备忘录写入函数，往数据库存入记录，拿到回执“已保存备忘”，拼回账本',
            },
            {
              r: '第 3 轮',
              in: '追加了“工具结果：已保存备忘”（两步都齐了）',
              llm: '今天北京天气很好（晴 28°C），已帮你记下买冰美式！',
              host: '开头不是 CALL:，说明是正式回复 → 结束循环，把这句话展示到用户屏幕上 ✅',
            },
          ]}
        />
        <p>
          看到第 3 轮接出的那句话了吗？
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
            <TokenChip text="好" tone={4} size="sm" />
          </span>
          不再是闭卷瞎蒙的“62% 概率常见词”，而是<strong>真正查过实时气温（28°C 晴）、真正帮你办完了备忘录之后</strong>，有理有据写出来的回答！
        </p>
        <p>
          为了让各家大模型连接成千上万种外部工具时不用每家各写一套说明书格式，业界还推出了像 <Term id="mcp">MCP 协议</Term>这样的统一插头标准——就像电脑的 USB 接口，写好的日历、数据库、浏览器工具插到哪款 AI 软件上都能直接递纸条调用。
        </p>

        <h3>清醒认识边界：为什么全自动连跑几十步的 Agent 容易翻车？</h3>
        <MathBoost topic="compound-prob" title="连乘打折定律：0.9 的 10 次方只剩 0.35">
          <p>
            假设模型每一步选工具、填参数有 <b>90%（0.9）</b>的把握不出错，看着挺高了；但如果一个复杂任务要连续自动跑 10 轮，
            一步都不歪的概率是 <code>0.9 × 0.9 × …（连乘 10 次）≈ 0.35</code>，将近三分之二的概率会在半路跑偏！
          </p>
        </MathBoost>
        <DataTable
          no="15-2"
          caption="Agent 的三大现实风险与工程护栏"
          columns={[
            { key: 'risk', label: '常见翻车点', nowrap: true },
            { key: 'why', label: '原因' },
            { key: 'guard', label: '靠谱产品的护栏做法' },
          ]}
          rows={[
            { risk: '一步填错，步步跑偏', why: '连乘打折 + 自回归将错就错', guard: '工具报错时把具体错误原因递回第 ① 站，让模型看到报错自我修正（就像程序员看报错改代码）' },
            { risk: '死循环烧光额度', why: '同一个工具反复失败，模型换汤不换药一直重试', guard: '宿主程序必须设硬上限（如最多循环 10 轮就强制刹车）' },
            { risk: '误删数据 / 乱发邮件', why: '幻觉或网页里藏了恶意提示词注入指令', guard: '只读查询放行自动跑；涉及删改、花钱、外发消息的高危工具必须弹窗让人类点“确认执行”' },
          ]}
        />

        <h3>全书终极大合龙：4 篇 15 节，其实只讲了一台机器</h3>
        <p>
          走到这里，我们的整趟旅程就要收官了。回头俯瞰，从第 1 节那个只有两个旋钮的奶茶公式，到今天能查资料、调工具干活的 Agent，
          <strong>中间没有任何一步跳出了你在本书亲手算过的加减乘除</strong>：
        </p>
        <Figure no="15-2" caption="四篇十五节合龙图：地基、流水线、训练边界与外挂应用" wide>
          <WholeBookMap />
        </Figure>
        <DataTable
          no="15-3"
          caption="全书 15 节一句话总钥匙（哪一节印象模糊了，点过去五分钟就能捡回来）"
          columns={[
            { key: 'ch', label: '章节', nowrap: true },
            { key: 'key', label: '这一节解决的核心卡点与那把钥匙' },
          ]}
          rows={[
            { ch: <a className="link" href={href.chapter('01')}>第 01 节</a>, key: 'if-else 写不完语言规则 → 搭带旋钮（参数）的模型骨架，让数据决定旋钮位置' },
            { ch: <a className="link" href={href.chapter('02')}>第 02 节</a>, key: '几十亿旋钮没法挨个试 → 先猜、算损失罚分、顺着梯度下坡一小步一小步拧' },
            { ch: <a className="link" href={href.chapter('03')}>第 03 节</a>, key: '一条直线画不出拐弯规律 → 加权求和配 ReLU 筛子，并排叠层拼出任意形状' },
            { ch: <a className="link" href={href.chapter('04')}>第 04 节</a>, key: '一任务一机器太笨太贵 → 万能任务“猜下一个字”，自回归循环生成整段话' },
            { ch: <a className="link" href={href.chapter('05')}>第 05 节</a>, key: '电脑不认汉字 → BPE 词表把“今天天气很”切成小块并换成编号 [1234, 5678, 90]' },
            { ch: <a className="link" href={href.chapter('06')}>第 06 节</a>, key: '编号大小没语义 → 查出每词一排特征数字（词向量），用点积算意思远近' },
            { ch: <a className="link" href={href.chapter('07')}>第 07 节</a>, key: '查表分不清上下文 → 自注意力拿 Q 对 K 打分，按比例把“天气”混进“很”' },
            { ch: <a className="link" href={href.chapter('08')}>第 08 节</a>, key: '注意力不存世界常识 → FFN 便签墙对暗号补进知识，配残差连接叠上几十层' },
            { ch: <a className="link" href={href.chapter('09')}>第 09 节</a>, key: '一排数字怎么开口说话 → 点积打分、Softmax 变概率、按温度控制随机抽签挑出“好”' },
            { ch: <a className="link" href={href.chapter('10')}>第 10 节</a>, key: '毛坯接龙机不会聊天 → 预训练攒知识、SFT 学答题格式、RLHF 对齐学规矩分寸' },
            { ch: <a className="link" href={href.chapter('11')}>第 11 节</a>, key: '为什么一本正经编瞎话 → 按通顺度接龙 + 旋钮有损压缩 + 自回归将错就错' },
            { ch: <a className="link" href={href.chapter('12')}>第 12 节</a>, key: '显卡爆满与长聊失忆 → 7B/70B 是固定旋钮显存，上下文窗口受制于注意力平方暴增' },
            { ch: <a className="link" href={href.chapter('13')}>第 13 节</a>, key: '换种问法效果差十倍 → 提示词在铺前文轨道，思维链把输出框当外接草稿纸' },
            { ch: <a className="link" href={href.chapter('14')}>第 14 节</a>, key: '不知道私有新资料 → RAG 用向量点积先搜相关段落塞进第 ① 站，闭卷变开卷' },
            { ch: '第 15 节', key: '只会说话不会动手 → 模型吐调用纸条，外部程序真执行并把结果接回第 ① 站循环（Agent）' },
          ]}
        />
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="24 行纯 Python 跑通一个带两件真工具的极简 Agent">
        <p>
          下面这段代码没有任何黑盒：<code>get_weather</code> 和 <code>add_memo</code> 是两个真能干活的普通函数，<code>saved_memos</code> 是外部世界的真实列表；
          <code>fake_llm</code> 只吐字符串，外面的 <code>for</code> 循环负责拦纸条、调函数、把结果拼回 <code>history</code> 账本。
        </p>
        <CodeBlock
          title="极简三轮 Agent：查天气 → 判断超 25 度 → 写备忘录 → 汇报用户"
          code={`
saved_memos = []                                           # 外部世界的真实备忘录列表（模型自己碰不到）
def get_weather(city):                                     # 外部工具 1：真正去查实时天气的普通 Python 函数
    return city + "晴，28°C"                                # 返回查询结果（模拟实时接口）
def add_memo(note):                                        # 外部工具 2：真正写入备忘录的普通 Python 函数
    saved_memos.append(note)                               # 往真实列表里存入一条记录
    return "已保存备忘：" + note                             # 返回执行回执
tools = {"get_weather": get_weather, "add_memo": add_memo} # 工具箱：工具名 → 对应的真实函数
def fake_llm(history):                                     # 模拟只会输出文字的接龙机（看当前账本决定下一句写啥）
    if "晴，28°C" not in history:                           # 账本里还没有天气结果时
        return "CALL:get_weather:北京"                      #   先写一张“申请查北京天气”的纸条
    if "已保存备忘" not in history:                          # 看到 28°C 超过 25 度、但还没记备忘时
        return "CALL:add_memo:下午买冰美式"                  #   再写一张“申请记备忘”的纸条
    return "今天北京天气很好（晴 28°C），已帮你记下买冰美式！"   # 两件事都办妥，输出给用户的最终回答
history = "用户：查北京天气，超25度就记备忘下午买冰美式。\\n"      # 第 ① 站初始账本
for step in range(1, 5):                                   # Agent 循环：想 → 做 → 看结果 → 再想
    reply = fake_llm(history)                              # 1. 让模型接下一句文字
    print("第", step, "轮模型输出 →", reply)                 # 打印模型吐出的文字
    if not reply.startswith("CALL:"):                      # 2. 如果不是工具纸条，说明是给用户的最终回答
        break                                              #    任务完成，结束循环！
    parts = reply.split(":")                               # 3. 拦截纸条：拆出 CALL、工具名、参数
    result = tools[parts[1]](parts[2])                     # 4. 外部程序真正动手执行工具函数
    print("  ↳ 外部程序执行", parts[1], "拿到结果 →", result)  # 打印工具返回结果
    history = history + "模型申请：" + reply + "\\n工具结果：" + result + "\\n"  # 5. 把结果拼回第 ① 站账本，进入下一轮
print("外部真实备忘录里现在有：", saved_memos)                 # 验证外部世界真的被改变了
`}
          output={`
第 1 轮模型输出 → CALL:get_weather:北京
  ↳ 外部程序执行 get_weather 拿到结果 → 北京晴，28°C
第 2 轮模型输出 → CALL:add_memo:下午买冰美式
  ↳ 外部程序执行 add_memo 拿到结果 → 已保存备忘：下午买冰美式
第 3 轮模型输出 → 今天北京天气很好（晴 28°C），已帮你记下买冰美式！
外部真实备忘录里现在有： ['下午买冰美式']
`}
        />
        <p>
          把第 8 行的 <code>fake_llm(history)</code> 换成一行调用云端大模型的 API 请求，这 24 行代码就是一个货真价实、能联网能办事的现代 AI Agent 核心引擎！
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="Agent 浪潮里满天飞的黑话，底牌全在这里">
        <JargonTable
          rows={[
            { term: '工具调用 / 函数调用 Tool / Function Calling', plain: '模型按约定格式（通常是 JSON）吐出函数名与参数，由外部程序代为执行', step: '三 · 图 15-1' },
            { term: '宿主程序 Host / Runtime', plain: '包在模型外面的那段普通程序，负责拦纸条、跑函数、管循环上限', step: '四 · for 循环' },
            { term: '工具描述 JSON Schema', plain: '写进系统提示词里的《工具使用说明书》（函数叫啥、收什么参数）', step: '三 · 表 15-1 第 1 轮' },
            { term: '智能体 Agent', plain: '模型 + 工具箱 + “想→做→看结果→再想”的自主循环', step: '三 · 表 15-1 三轮闭环' },
            { term: 'ReAct 模式', formula: 'Reason + Act', plain: '每轮先打两行草稿写明“我为什么要调这个工具”（思维链），再吐出工具调用纸条', step: '第 13 节 + 本节结合' },
            { term: 'MCP 模型上下文协议', formula: 'Model Context Protocol', plain: '连接 AI 与外部工具/数据源的统一“USB 插头标准”，工具写一次到处能插', step: '三 · MCP 一段' },
            { term: '人在回路 Human-in-the-loop', plain: '遇到转账、删库、发外部邮件等高危工具纸条时，暂停循环弹框让人点批准', step: '三 · 表 15-2 末行' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="毕业自测：把整台大模型讲给身边的外行朋友听">
        <Feynman
          items={[
            {
              q: '朋友惊叹：“现在的 AI Agent 太神了，居然能自己打开终端跑代码、自己上网订票，大模型是不是已经突破文字限制、长出手脚了？”你怎么用两句话给他祛魅？',
              answer: (
                <p>
                  大模型本体依然被关在显存里，从头到尾只会吐文字 Token！所谓“动手”，只是它在纸条上写出了一行规范的调用指令（如 <code>CALL:查机票</code>），
                  真正联网、跑终端、点按钮的全是包在它外面的普通软件程序，干完再把结果文字塞回输入框让它接着往下读而已。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '既然大模型不会真执行代码，那给 Agent 开放电脑最高权限绝对安全。',
                  right: '虽然动手的是外部程序，但“动哪个手、传什么参数”听的是模型的纸条！如果模型产生幻觉或被恶意网页提示词注入骗了，写出一张“删除桌面文件夹”的纸条而宿主程序又不加拦截确认，文件就真没了。',
                },
              ],
            },
            {
              q: '同样是帮大模型补齐外部信息，上一节的 RAG 和这一节的 Tool Calling / Agent 有什么本质区别？',
              answer: (
                <p>
                  RAG 是<strong>固定在提问前自动翻一次静态资料库</strong>，模型被动拿到现成书页；
                  Tool Calling 与 Agent 是<strong>把工具清单交给模型自己按需点菜</strong>，不仅能多轮动态追查实时接口、做精确计算，还能真正向外部系统写入数据、执行动作（甚至可以把“去 RAG 知识库搜一次”也包装成 Agent 手里的其中一个工具！）。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '有了 Agent，以后所有简单需求都该做成十几个工具自由循环的大 Agent。',
                  right: '能用固定两步“RAG + 一次接龙”搞定的事，千万别过度设计成自由多轮循环——步数越多越慢越贵，还会撞上 0.9¹⁰ = 0.35 的连乘翻车定律。',
                },
              ],
            },
            {
              q: '【全书毕业题】现在如果有人指着聊天框问你：“我敲进一句‘今天天气很’，大模型到底是怎么一步步给我蹦出‘好’字的？”你能不带一个让人发懵的术语，三十秒串完整个故事吗？',
              answer: (
                <p>
                  电脑不认汉字，先把这句话切成“今天 / 天气 / 很”三小块换成编号，再给每块查出一排代表意思的特征数字；
                  接着走几十层加工——每一层里先让“很”回头看前文吸收“天气”的信息，再去背过的知识便签墙里调出“描述天气常接好评或冷热”的常识；
                  最后拿加工完的那排数字给词表里几万个字打分、换算成概率（“好”占六成多、“热”占一成多），转盘抽签挑出“好”字吐到屏幕上，再把“好”拼回句尾去猜下一个字！
                </p>
              ),
              pitfalls: [
                {
                  wrong: '大模型是一个高深莫测、只有数学博士才配看懂的魔法黑盒。',
                  right: '拆到底，整台机器不过是“查表、对应相乘再相加、负数变零、按比例抽签”这几样小学算术，重复了几十亿次——而你已经把每一块零件都亲手算明白啦！',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
