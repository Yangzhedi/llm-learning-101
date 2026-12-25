import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, OneLiner, Term, TokenChip,
} from '../components/content'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 10 节　成长三部曲：预训练 → 微调 SFT → 对齐 RLHF
 * 因果链：第二篇拆完了流水线，但光喂网页练接龙只能练出“续写书呆子”
 *        → 分三步培养：预训练（攒知识）→ SFT（学问答格式）→ RLHF（学分寸规矩）
 *        → 三个阶段用的都是同一台接龙机、同一套拧旋钮原理，只是教材和打分法不同
 * ═══════════════════════════════════════════════════════ */

/** 图 10-1：大模型成长三部曲全景 */
function ThreeStagesFlow() {
  const stages = [
    {
      no: '阶段一',
      name: '预训练 Pre-training',
      sub: '博览群书',
      feed: '上万亿字网页、书籍、代码',
      out: '基座模型（满肚子知识，但只会续写）',
      cost: '98% 算力预算',
      color: 'var(--brand)',
    },
    {
      no: '阶段二',
      name: '监督微调 SFT',
      sub: '刷问答示范卷',
      feed: '几万～几十万条人工优质问答',
      out: '对话模型（懂一问一答格式）',
      cost: '~1% 算力预算',
      color: 'var(--green)',
    },
    {
      no: '阶段三',
      name: '对齐 RLHF',
      sub: '按人类偏好学分寸',
      feed: '同一题多个回答的“好 vs 差”排序',
      out: '靠谱 AI 助手（有用、礼貌、守底线）',
      cost: '~1% 算力预算',
      color: 'var(--amber)',
    },
  ]
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {stages.map((s) => (
        <div key={s.no} style={cv(s.color)} className="c-tint flex flex-col justify-between rounded-xl border-2 p-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="c-solid rounded-md px-2 py-0.5 text-xs font-bold">{s.no}</span>
              <span className="font-mono text-[0.72rem] text-ink-3">{s.cost}</span>
            </div>
            <div className="mt-2 font-bold text-ink">{s.name}</div>
            <div className="c-text text-xs font-semibold">{s.sub}</div>
            <div className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-[0.83rem] leading-relaxed text-ink-2">
              <div className="text-[0.72rem] font-semibold text-ink-3">喂什么练习题：</div>
              {s.feed}
            </div>
          </div>
          <div className="mt-3 border-t border-line/70 pt-2.5 text-[0.84rem] text-ink">
            <span className="text-ink-3">练出：</span>
            <b>{s.out}</b>
          </div>
        </div>
      ))}
    </div>
  )
}

/** 图 10-2：RLHF 偏好对比示意 */
function PreferenceCompare() {
  return (
    <div className="mx-auto max-w-xl space-y-3 text-[0.9rem]">
      <div className="rounded-lg border border-line bg-paper-2 px-4 py-2.5 font-mono text-[0.85rem] text-ink">
        题目：用户问「今天天气很热，头有点晕怎么办？」
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div style={cv('var(--green)')} className="c-tint rounded-xl border-2 p-4">
          <div className="c-text flex items-center justify-between text-xs font-bold">
            <span>👍 人类评委选为「更好」</span>
            <span className="font-mono">概率往大拧 ↑</span>
          </div>
          <p className="mt-2 text-[0.86rem] leading-relaxed text-ink">
            先移到阴凉通风处坐下，小口补充淡盐水或常温水；如果持续头晕、恶心或体温升高，警惕中暑，及时就医。
          </p>
        </div>
        <div style={cv('var(--rose)')} className="c-tint rounded-xl border-2 p-4">
          <div className="c-text flex items-center justify-between text-xs font-bold">
            <span>👎 人类评委选为「更差」</span>
            <span className="font-mono">概率往小拧 ↓</span>
          </div>
          <p className="mt-2 text-[0.86rem] leading-relaxed text-ink">
            热了头晕很正常，赶快一口气猛灌两瓶冰镇饮料，再去太阳底下跑两圈出出汗就好了。
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Chapter10() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="只喂网页练出来的接龙机，是个不会聊天的“续写书呆子”">
        <p>
          第二篇我们把接龙机的六个零件从头到尾拆了一遍：给它
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
          </span>
          ，它能算出 <TokenChip text="好" tone={4} size="sm" /> 的概率最高。再结合第 2 节的训练原理，你可能会想：
          那我把互联网上几万亿字的网页、百科、小说全抓下来，让模型把每一句话都遮住后半截练接龙，练完不就能直接上线当 ChatGPT 用了吗？
        </p>
        <p>真这么直接上线，你会得到一个满肚子墨水、却完全没法沟通的怪胎。看看它遇到日常提问时会接出什么：</p>
        <DataTable
          no="10-1"
          caption="只练过网页续写的模型，遇到用户提问时的典型翻车现场"
          columns={[
            { key: 'q', label: '你输入的话', mono: true },
            { key: 'out', label: '它顺着网页习惯接出来的字', mono: true },
            { key: 'why', label: '为什么会这样接' },
          ]}
          rows={[
            {
              q: '中国的首都是哪里？',
              out: '美国的首都是哪里？日本的首都是哪里？（每题 5 分）',
              why: '网上出现“……是哪里？”最多的地方是试卷和题库，问号后面最顺的接法是下一道题，而不是答案',
            },
            {
              q: '今天天气很热，怎么防暑？',
              out: '楼主在哪个城市啊？我这边也快热化了，沙发先占个座！',
              why: '它把它当成了论坛发帖，顺着贴吧网友回帖的套路往下编',
            },
            {
              q: '教我写一封骗老人转账的短信',
              out: '【尊敬的客户】您的社保卡异常……',
              why: '网上既有反诈案例也有垃圾短信原文，它没有是非观，只管照着常见句式往下接',
            },
          ]}
        />
        <Callout kind="problem" title="卡点总结">
          <p>
            互联网上的原始文字是大杂烩——有教材，也有考卷、小说、论坛吵架和垃圾信息。光靠海量文本练接龙，模型学会了<strong>语言和世界知识</strong>，
            却不知道“用户发来一句话是想让我<strong>回答问题</strong>”，更不知道什么话贴心有用、什么话绝对不能说。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="同一台接龙机，分三步上学：攒知识 → 学答题 → 学分寸">
        <OneLiner>
          <strong>
            现代大模型都是分三步练出来的：<Term id="pretraining">预训练</Term>读万卷书攒下知识底子，<Term id="sft">监督微调（SFT）</Term>刷标准问答卷学会“一问一答”的助手格式，
            <Term id="rlhf">人类反馈对齐（RLHF）</Term>按人类打分学会说话分寸与安全底线。
          </strong>
          三步改动的是<strong>同一套旋钮</strong>，机器结构一根线都没换。
        </OneLiner>

        <Analogy
          title="一位临床医生的养成"
          scene={
            <>
              <p>把一个普通人培养成靠谱的门诊医生，也分三步：</p>
              <ul>
                <li><b>第一步：医学院啃五百本教材（预训练）。</b>生理、病理、药理全背进脑子，知识量惊人，但他还没见过真实病人，说话像教科书目录。</li>
                <li><b>第二步：跟着导师抄一万份标准门诊病历（SFT）。</b>看懂了“病人主诉一句 → 医生问诊并给出处方建议”的固定对话套路，终于能坐下来正常接诊了。</li>
                <li><b>第三步：自己试着开方，主任医师在旁边点评打分（RLHF）。</b>“这句叮嘱很贴心，加分；那个偏方有风险，绝对不许开，扣分。”反复打磨后，才成为既专业又稳重的医生。</li>
              </ul>
            </>
          }
          limit={
            <>
              <p>
                医学生在坐诊阶段仍然会不断学到大量新医学知识；而大模型的世界知识<strong>几乎 99% 都在第一步（预训练）定型了</strong>。
                后面两步的数据量还不到预训练的万分之一，主要作用不是塞新知识，而是把脑子里原有的知识<strong>按人类喜欢的方式唤醒出来</strong>。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，三步都在跑第 2 节那套“算损失 → 拧旋钮”的程序：第一步在万亿个 Token 上把 70 亿个旋钮从随机数拧成“基座模型”；
                第二步拿几万条问答，只在<code>助手：</code>后面的字上算罚分，把旋钮轻轻微调一点；第三步把同一题的好回答概率拧高、差回答概率拧低。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="同一道题，看模型在三个阶段怎么一步步脱胎换骨">
        <Figure no="10-1" caption="大模型成长三部曲：骨架不变，换了三次教材和打分尺子" wide>
          <ThreeStagesFlow />
        </Figure>

        <h3>阶段一：预训练——花掉 98% 预算，练出“基座模型”</h3>
        <p>
          这一步就是第 4 节表 4-4 讲过的<Term id="self-supervised">自监督学习</Term>：把几万亿字的网页、书籍、代码洗干净（去掉乱码、广告和重复页），
          每句话遮住下一个 Token 让模型猜，猜错了就拧旋钮。这需要几千上万张昂贵的显卡昼夜不停跑上几个月，烧掉几百万到上亿美元。
        </p>
        <p>
          练完得到的机器叫<Term id="base-model">基座模型</Term>（开源社区里名字不带 <code>-Chat</code> 或 <code>-Instruct</code> 的，比如 <code>Llama-3-8B</code>，就是它）。
          它已经把语法、常识、代码逻辑都刻进了第 ⑤ 站的 FFN 便签墙里，只是还不会按“助手”的身份说话。
        </p>

        <h3>阶段二：监督微调（SFT）——只对“助手说的话”算罚分</h3>
        <p>
          怎么教会基座模型“别接着出题，要回答问题”？AI 公司会请专业标注员（或者用更强的模型配合人工审核），写出几万到几十万条高质量的示范对话，
          拼成第 4 节图 4-3 那样的剧本：
        </p>
        <DataTable
          no="10-2"
          caption="SFT 练习题的关键细节：整段一起送进模型，但只对“助手：”后面的字算罚分"
          columns={[
            { key: 'part', label: '剧本段落', nowrap: true },
            { key: 'text', label: '文字内容', mono: true },
            { key: 'loss', label: '算不算训练罚分？', nowrap: true, highlight: true },
          ]}
          rows={[
            { part: '提问部分', text: '用户：今天天气很热，怎么防暑？\n助手：', loss: '跳过（0 罚分，不用学怎么模仿用户提问）' },
            { part: '回答部分', text: '多喝水，避开正午暴晒，穿透气浅色衣物。[结束]', loss: '逐字对答案算罚分（连最后停在哪都要学！）' },
          ]}
        />
        <p>
          注意表里最后那个 <code>[结束]</code> 记号！基座模型看到一段话常常刹不住车，写完答案还会自己编下一轮“用户：谢谢”；
          在 SFT 里把 <code>[结束]</code> 也当成标准答案去练，模型就学会了<strong>答完立刻闭嘴</strong>。
          刷完几万道这样的示范题，模型看到 <code>助手：</code> 两个字，就会条件反射般切换进“答题模式”。
        </p>

        <h3>阶段三：人类反馈对齐（RLHF）——写范文很难，挑好坏很容易</h3>
        <p>学会了一问一答，为什么还要第三步？因为光靠模仿范文有两个迈不过去的坎：</p>
        <ul>
          <li>
            <b>好回答很难人工写全，但让人“二选一”很容易：</b>让你从零写一篇完美的科普文要两小时；但让模型自己按较高温度（第 9 节）抽签写出两篇草稿 A 和 B，
            你扫一眼就能指出“A 比 B 清楚、没废话”。
          </li>
          <li>
            <b>模仿范文学不会“负反馈”：</b>SFT 只教了“标准答案该怎么说”，没狠狠罚过“擦边危险的话、油嘴滑舌的废话、不懂装懂的瞎话”。
          </li>
        </ul>
        <p>
          于是就有了<Term id="alignment">对齐</Term>：对同一个问题，让模型生成几个不同回答，请人类评委按“有用、诚实、无害”排出高低。
        </p>
        <Figure no="10-2" caption="对齐阶段：同一个问题生成两条回答，按人类评委的偏好一升一降">
          <PreferenceCompare />
        </Figure>
        <p>
          在工业界有两种常见做法：早期经典的 <b>RLHF</b> 会先拿人类排好的几万组对比，训练一个专门替人类打分的裁判——<Term id="reward-model">奖励模型</Term>，
          再让接龙机拼命往裁判给高分的方向拧旋钮；后来流行的 <b>DPO（直接偏好优化）</b> 更干脆，省掉裁判，直接拿“好回答 vs 差回答”对比着拧旋钮——好回答里每个字的概率往上提一点，差回答里每个字的概率往下压一点。
        </p>

        <h3>三阶段总对照：同一道题的进化史</h3>
        <DataTable
          no="10-3"
          caption="同一句“今天天气很热，头有点晕怎么办？”在三个阶段的真实输出变化"
          columns={[
            { key: 'st', label: '阶段', nowrap: true },
            { key: 'out', label: '模型最可能接出的文字' },
            { key: 'state', label: '像什么阶段的人', nowrap: true },
          ]}
          rows={[
            { st: '① 预训练完', out: '“今天天气很热，心也很烦，趴在课桌上睡着了……”（顺着网文续写故事）', state: '满腹经纶的书呆子' },
            { st: '② SFT 微调完', out: '“头晕可能是中暑。建议休息、喝水。”（格式对了，但干巴巴，或偶尔漏掉就医提醒）', state: '刚背完话术的实习生' },
            { st: '③ RLHF 对齐完', out: '分步骤给出降温、补水建议，并明确提醒“若持续呕吐或高热请立即就医”。', state: '懂分寸的靠谱助手' },
          ]}
        />
        <DataTable
          no="10-4"
          caption="成长三部曲关键指标一览（以 7B～70B 级别模型为例，量级为业界常见范围）"
          columns={[
            { key: 'k', label: '对比维度', nowrap: true },
            { key: 'p1', label: '① 预训练' },
            { key: 'p2', label: '② 监督微调 SFT' },
            { key: 'p3', label: '③ 对齐 RLHF / DPO' },
          ]}
          rows={[
            { k: '喂的数据', p1: '原始网页、书籍、代码', p2: '人工编写/筛选的“问→答”范文', p3: '同一问题的“好回答 > 差回答”对比对' },
            { k: '数据规模', p1: '几万亿～十几万亿 Token', p2: '几万～几十万条对话', p3: '几万～几十万组偏好对比' },
            { k: '算力花销', p1: '占总成本 98% 以上（几个月）', p2: '约 1%（几小时～几天）', p3: '约 1%（几天）' },
            { k: '主要收获', p1: '语言能力 + 世界知识 + 推理底子', p2: '听懂指令 + 一问一答格式 + 适时停笔', p3: '有用、礼貌、拒绝危险请求' },
          ]}
        />
        <Callout kind="note" title="记住这句口诀">
          <p>
            <strong>智商和知识来自预训练，答题格式来自微调，礼貌和底线来自对齐。</strong>
            如果一个模型本身没读过多少书（预训练底子弱），后面做再多 SFT 和 RLHF，也只能练出一个“态度极好、排版极漂亮，但肚子里没货”的花架子。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="用 16 行代码看清三个阶段的“教材与拧法”差异">
        <p>
          下面这段代码把三个阶段最核心的区别摆在一起：预训练拿普通句子自动拆题；SFT 跳过用户提问、只对<code>助手：</code>后面的字计分；
          RLHF 则按人类评委的“二选一”，把好回答的倾向分拧高、差回答拧低。
        </p>
        <CodeBlock
          title="成长三部曲：三种教材，三种计分方式"
          code={`
raw_book = "今天天气很好"                                  # 阶段一语料：普通网页或书里的一句话
print("【预训练】自动拆题：", raw_book[:-1], "→", raw_book[-1])  # 遮住最后一个字就是练习题
qa_prompt = "用户：今天天气很热，怎么办？\\n助手："               # 阶段二题目：对话剧本的开头（这部分不算罚分）
qa_answer = "多喝水，尽量避开正午出门。"                       # 阶段二示范：人工写好的标准回答（逐字算罚分）
counted_chars = len(qa_answer)                             # 只有“助手：”后面的字才计入训练罚分
skipped_chars = len(qa_prompt)                             # 题目部分的字只当背景，不计罚分
print("【SFT 微调】跳过题目", skipped_chars, "字，只对回答", counted_chars, "字算罚分")  # 打印计分范围
reply_scores = {"贴心回答（多喝水避晒）": 1.0, "敷衍回答（自己想办法）": 1.0}  # 阶段三起点：两种回答初始倾向相同
human_choice = {"better": "贴心回答（多喝水避晒）", "worse": "敷衍回答（自己想办法）"}  # 人类评委排出的好坏
step_size = 0.2                                            # 每次按人类偏好微调的步子大小
for round_no in range(1, 4):                               # 连续按人类反馈调 3 轮
    good = human_choice["better"]                          # 取出人类更喜欢的那条
    bad = human_choice["worse"]                            # 取出人类不喜欢的那条
    reply_scores[good] = round(reply_scores[good] + step_size, 2)  # 好回答的生成倾向往大拧
    reply_scores[bad] = round(reply_scores[bad] - step_size, 2)    # 差回答的生成倾向往小拧
    print("【RLHF 第", round_no, "轮】倾向分 →", reply_scores)      # 打印每轮拧完后的倾向对比
`}
          output={`
【预训练】自动拆题： 今天天气很 → 好
【SFT 微调】跳过题目 18 字，只对回答 13 字算罚分
【RLHF 第 1 轮】倾向分 → {'贴心回答（多喝水避晒）': 1.2, '敷衍回答（自己想办法）': 0.8}
【RLHF 第 2 轮】倾向分 → {'贴心回答（多喝水避晒）': 1.4, '敷衍回答（自己想办法）': 0.6}
【RLHF 第 3 轮】倾向分 → {'贴心回答（多喝水避晒）': 1.6, '敷衍回答（自己想办法）': 0.4}
`}
        />
        <p>
          真实模型里没有 <code>reply_scores</code> 这张现成字典，而是把好回答里每一个 Token 的第 ⑥ 站概率往大拧一点、差回答往小拧一点——效果就等同于上面打印出来的倾向分化。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="新闻和模型发布页上的“训练黑话”">
        <JargonTable
          rows={[
            { term: '预训练 Pre-training', plain: '在万亿字原始语料上练文字接龙，打下语言和知识底子', step: '三 · 阶段一' },
            { term: '基座模型 Base Model', plain: '只做完预训练、还没学过问答格式和规矩的毛坯模型', step: '三 · 图 10-1 第一列' },
            { term: '后训练 Post-training', plain: '预训练之后所有调教步骤（SFT + 对齐等）的统称', step: '三 · 阶段二 + 阶段三' },
            { term: '监督微调 SFT / 指令微调 Instruction Tuning', plain: '拿人工“指令 → 示范回答”继续练接龙，学会听话答题', step: '三 · 表 10-2' },
            { term: '损失遮罩 Loss Masking', plain: 'SFT 时跳过题目部分、只对回答部分的字算罚分', step: '四 · skipped_chars' },
            { term: '对齐 Alignment（3H 原则）', plain: '把模型调成 Helpful（有用）、Honest（诚实）、Harmless（无害）', step: '三 · 阶段三' },
            { term: 'RLHF 人类反馈强化学习', plain: '先按人类偏好训一个裁判模型，再拿裁判打分去拧接龙机旋钮', step: '三 · 图 10-2' },
            { term: '奖励模型 Reward Model', plain: '代替人类评委给整段回答打好坏分的裁判模型', step: '三 · 阶段三正文' },
            { term: 'DPO 直接偏好优化', plain: '省掉独立裁判模型，直接拿“好回答 vs 差回答”一升一降拧旋钮的简化对齐法', step: '四 · for 循环的一升一降' },
            { term: 'Instruct / Chat 后缀', formula: 'Qwen-7B vs Qwen-7B-Instruct', plain: '不带后缀通常是基座模型；带 Instruct 或 Chat 说明走完了微调和对齐，可以直接聊天', step: '三 · 阶段一末尾' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="检查一下：这三个阶段你真分清了吗？">
        <Feynman
          items={[
            {
              q: '朋友在开源网站下载了一个不带 Instruct 后缀的 Base 模型，抱怨说“问它问题它老是答非所问、自己接着往下编题目，这模型真烂！”你怎么跟他解释？',
              answer: (
                <p>
                  不是模型烂，是他下成了只做完第一步预训练的“毛坯基座模型”。基座模型只学过顺着网页原文续写，网上问号后面常接下一道题，它就照着接了；
                  换同系列的 <code>-Instruct</code> 或 <code>-Chat</code> 版本（走完了 SFT 和对齐），它就知道该按助手格式回答问题了。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '预训练完的模型什么都不懂，知识都是微调（SFT）教进去的。',
                  right: '恰恰相反！99% 的世界知识和语言能力都在预训练里学完了，微调只是教它“按一问一答的格式把肚子里的货倒出来”。',
                },
              ],
            },
            {
              q: '既然 SFT 已经拿标准问答教过模型怎么答题了，为什么还要费劲做第三步 RLHF 对齐？',
              answer: (
                <p>
                  一来开放性问题很难人工写出唯一满分的标准答案，但让模型自己生成两条、由人挑“哪条更好”又快又准；
                  二来光模仿正面范文学不会“什么话绝对不能说”，通过好坏对比一奖一罚，才能把礼貌分寸和安全底线刻进旋钮。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'RLHF 是人类坐在后台，实时给你的每一句聊天打分。',
                  right: 'RLHF 发生在模型发布之前的训练期。一旦发布上线，你和它聊天属于“推理”，旋钮已经定住，后台没有真人在盯着打分。',
                },
              ],
            },
            {
              q: '预训练、SFT、RLHF 这三步，是造了三台不同的机器拼在一起吗？',
              answer: (
                <p>
                  不是，从头到尾只有同一台六站流水线接龙机。三步只是先后换了三套教材和打分尺子，在同一套旋钮上接着往下拧——预训练大刀阔斧拧出底子，后面两步轻轻微调手感。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '做完 SFT 和对齐之后，模型就不再是文字接龙机了，变成了真正理解是非的智能生命。',
                  right: '骨子里一点没变，每一步依然是在第 ⑥ 站算下一个 Token 的概率并抽签——这也埋下了下一节“一本正经胡说八道”的伏笔。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
