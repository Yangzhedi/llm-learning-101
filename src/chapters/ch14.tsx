import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, StepFlow, Term, VectorTable,
} from '../components/content'
import { href } from '../lib/router'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 14 节　RAG 外挂知识库：把“闭卷考试”变成“开卷翻书”
 * 因果链：提示词铺不出模型没见过的私有文档和昨日新闻，全塞进窗口又装不下
 *        → 在第 ① 站之前加一个“自动翻书员”：切小段 → 第 6 节词向量 + 点积搜最相关的几段 → 塞进提示词开卷答题
 *        → 手算 4 段公司手册的 3 维向量点积，字面没出现“带薪”照样以 0.91 精准命中
 *        → 讲透 RAG vs 微调（SFT）的黄金选型界限
 * ═══════════════════════════════════════════════════════ */

const RAG_DIMS = ['休假感', '报销感', '考勤感']

/** 图 14-1：RAG 两阶段全景（准备期建库 + 提问期开卷检索） */
function RagPipeline() {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-dashed border-line bg-paper-2/70 p-4">
        <div className="mb-2.5 text-xs font-bold text-ink-3">📦 平时准备期（文档入库，只需做一次）</div>
        <StepFlow
          steps={[
            { label: '公司内部文档', sub: 'PDF / 手册 / 网页' },
            { label: '切成小段', sub: '每段几百字', color: 'var(--amber)' },
            { label: '算出特征表', sub: '每段一排数字', color: 'var(--st-embed)' },
            { label: '存入向量库', sub: '原文 + 特征表', color: 'var(--brand)' },
          ]}
        />
      </div>
      <div className="rounded-xl border border-line bg-card p-4">
        <div className="mb-2.5 text-xs font-bold text-brand">🔍 用户提问期（每次提问在第 ① 站之前自动发生）</div>
        <StepFlow
          steps={[
            { label: '用户提问', sub: '也算成特征表' },
            { label: '点积找最近', sub: '挑出前 2～5 段', color: 'var(--st-embed)' },
            { label: '拼进第 ① 站', sub: '资料 + 原问题', color: 'var(--st-input)' },
            { label: '接龙机开卷作答', sub: '看着原文抄重点', color: 'var(--green)' },
          ]}
        />
      </div>
    </div>
  )
}

/** 图 14-2：最终送进第 ① 站的“开卷考试卷” */
function OpenBookPrompt() {
  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-xl border border-line bg-card font-mono text-[0.83rem] leading-[1.85]">
      <div style={cv('var(--amber)')} className="c-tint border-b px-4 py-2 text-xs font-bold">
        系统规矩：请仅依据下方参考资料回答；资料里没写的请直说“资料未提及”。
      </div>
      <div style={cv('var(--st-embed)')} className="c-tint border-b px-4 py-3">
        <div className="c-text text-xs font-bold">【自动搜出的参考资料 Top-2】</div>
        <div className="mt-1 text-ink">1. 入职满一年享 10 天带薪休假。</div>
        <div className="text-ink">2. 休假需提前 3 天在系统提交。</div>
      </div>
      <div className="px-4 py-3">
        <div className="text-ink">【用户问题】我来公司两年了，能休几天假？</div>
        <div className="text-brand font-bold">【助手回答】← 从这里开始接龙（稳稳接出“10 天，记得提前 3 天申请”）</div>
      </div>
    </div>
  )
}

export default function Chapter14() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="闭卷考试的两道死穴：不知道你公司的事，也不知道昨天的事">
        <p>
          上一节我们学会了在第 ① 站铺轨道。但轨道铺得再漂亮，也绕不开闭卷大模型的两道天然死穴：
        </p>
        <DataTable
          no="14-1"
          caption="单靠模型旋钮记忆，遇到这两类问题必卡壳"
          columns={[
            { key: 'dead', label: '死穴', nowrap: true },
            { key: 'ex', label: '典型问题' },
            { key: 'res', label: '闭卷大模型的表现' },
          ]}
          rows={[
            {
              dead: '① 私有知识没见过',
              ex: '“我来咱们公司两年了，今年能休几天假？怎么申请？”',
              res: '预训练语料里根本没有你公司内网的《员工手册》，要么摊手拒答，要么按劳动法通用条款瞎蒙一个错数字',
            },
            {
              dead: '② 世界每天在更新',
              ex: '“昨晚刚发布的某框架新版本改了哪些接口？”',
              res: '模型的记忆定格在预训练交卷那天（知识截止期），之后发生的新事一颗旋钮里都没有',
            },
          ]}
        />
        <p>
          你可能会问：第 13 节不是说可以把背景材料贴进提示词吗？那我干脆把全公司两千份制度文档、五百万字全部贴进第 ① 站不就完了？
          回想一下 <a className="link" href={href.chapter('12')}>第 12 节</a> 刚算过的账：一来五百万字早就撑爆了上下文窗口；
          二来就算硬塞十万字，每次问个小问题都要做上亿次自注意力打分，<strong>等十几秒、花几十倍的钱，还容易“中间迷失”漏看关键行</strong>。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            重训旋钮太慢太贵，全塞进窗口又装不下。我们需要在流水线<strong>第 ① 站门外</strong>配一个眼疾手快的“图书管理员”：
            每次用户一提问，先从几千份文档里精准抽出最相关的两三小段，只把这几百字递进窗口。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="先去资料库翻出那半页纸，再递给大模型做开卷阅读理解">
        <OneLiner>
          <strong>
            <Term id="rag">RAG（检索增强生成）</Term> = 先把大部头资料切成小段、算好特征表存起来；用户提问时，用点积搜出意思最接近的几小段，
            拼进第 ① 站的提示词里，让大模型看着现成原文作答。
          </strong>
          把凭记忆硬背的“闭卷考”，变成了按住书页抄重点的“开卷考”。
        </OneLiner>

        <Analogy
          title="开卷考试先查目录翻到第 42 页"
          scene={
            <>
              <p>
                法学开卷考试允许带十本厚法典进考场。聪明学生不会从第 1 页往后通读，而是先看考题问的是“违约金上限”，
                花十秒钟翻索引直接定位到《民法典》第 585 条那两段话，用手指按住这半页纸，照着条文严谨地写出答案。
              </p>
            </>
          }
          limit={
            <>
              <p>
                考场里翻目录和写答卷的是同一个学生；在 RAG 系统里，<strong>大模型自己根本没有动手去翻书</strong>！
                翻书的是挡在模型前面的普通检索程序，大模型从头到尾只看到一张已经被拼好了“两段参考资料 + 考题”的试卷。
              </p>
              <p>
                另外，如果前面的检索程序翻错了页、把无关段落塞了进来，大模型照样答不对——业内叫“搜得烂，答得就烂”。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，“翻书”靠的正是我们在 <a className="link" href={href.chapter('06')}>第 6 节</a> 学透的老朋友——<strong>特征表（向量）与点积</strong>！
                专门用一个小巧的向量化模型，把每段文档和用户提问都变成一排数字，两排数字做点积，分数最高的那几段就是意思最对口的参考资料。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="第 6 节的点积华丽回归：看它怎么搜出字面完全不同的答案">
        <Figure no="14-1" caption="RAG 的完整工作流：上面在平时离线做好，下面在每次提问的零点几秒内完成" wide>
          <RagPipeline />
        </Figure>

        <h3>第一步：把长手册切成小段，每段配一张特征表</h3>
        <p>
          假设公司《员工手册》被切成了 4 个<Term id="chunk">文档切片</Term>。为什么不直接用传统 Ctrl+F 搜关键词？
          看下面这个真实例子：员工问的是<strong>“能休几天假”</strong>，而手册原文写的是<strong>“享 10 天带薪休假”</strong>（如果员工问“年假几天”，原文甚至连“年假”两个字都没出现！）。
          只搜字面关键词很容易搜漏，而特征表看的是“意思”。
        </p>
        <p>为了能一眼心算，我们给每段文字配一个 3 格教学版特征表 <code>[休假感, 报销感, 考勤感]</code>，连同用户提问摆在一起：</p>
        <Figure no="14-2" caption="4 段员工手册切片与用户提问的 3 格特征表（真实系统常用 768 或 1536 格）">
          <VectorTable
            dims={RAG_DIMS}
            rows={[
              { label: '用户提问', values: [0.9, 0.0, 0.1], note: '“我来公司两年了，能休几天假？”' },
              { label: '切片 A（休假制度）', values: [1.0, 0.0, 0.1], note: '“入职满一年享 10 天带薪休假。”' },
              { label: '切片 B（差旅餐饮）', values: [0.0, 1.0, 0.0], note: '“出差餐补标准为每天 100 元。”' },
              { label: '切片 C（打卡时间）', values: [0.1, 0.0, 1.0], note: '“工作日早上 9:30 前完成打卡。”' },
              { label: '切片 D（请假流程）', values: [0.8, 0.0, 0.2], note: '“休假需提前 3 天在系统提交。”' },
            ]}
          />
        </Figure>

        <h3>第二步：逐段做点积打分，挑出前两名（Top-2）</h3>
        <MathBoost topic="vector" title="温故知新：点积 = 对应格子相乘再相加">
          <p>
            和第 6 节算“天气 vs 气候 = 0.92”一模一样：拿提问的 <code>[0.9, 0.0, 0.1]</code> 和每个切片逐格相乘再相加，存这些向量的仓库就叫<Term id="vector-db">向量数据库</Term>。
          </p>
        </MathBoost>
        <DataTable
          no="14-2"
          caption="手算提问与 4 段手册的语义相似度：字面没对上“带薪”，意思照样精准命中"
          highlightRows={[0, 3]}
          columns={[
            { key: 'c', label: '手册切片', nowrap: true },
            { key: 'calc', label: '提问 · 切片特征表', mono: true },
            { key: 's', label: '相似度得分', align: 'center', highlight: true },
            { key: 'pick', label: '去留', align: 'center', nowrap: true },
          ]}
          rows={[
            { c: 'A 休假制度', calc: '0.9×1.0 + 0×0 + 0.1×0.1', s: '0.91', pick: '入选 Top-1 ✅' },
            { c: 'B 差旅餐饮', calc: '0.9×0 + 0×1.0 + 0.1×0', s: '0.00', pick: '淘汰' },
            { c: 'C 打卡时间', calc: '0.9×0.1 + 0×0 + 0.1×1.0', s: '0.19', pick: '淘汰' },
            { c: 'D 请假流程', calc: '0.9×0.8 + 0×0 + 0.1×0.2', s: '0.74', pick: '入选 Top-2 ✅' },
          ]}
        />

        <h3>第三步：拼成“开卷试卷”，送进第 ① 站</h3>
        <p>检索程序把排前两名的切片 A 和 D 抽出来，套进第 13 节学过的提示词模板里，一起递进第 ① 站：</p>
        <Figure no="14-3" caption="送进接龙机第 ① 站的真实文字：答案已经白纸黑字摆在眼前">
          <OpenBookPrompt />
        </Figure>
        <p>
          这一下，第 11 节的幻觉被治得服服帖帖：模型根本不需要靠第 ⑤ 站的旋钮去瞎蒙你公司休几天，第 ④ 站的自注意力直接从眼前的参考资料里把“10 天”和“提前 3 天”搬过来，
          顺手还能标出“据《员工手册·休假制度》……”，方便人类一眼核查。<strong>明天公司把规定改成 12 天，只要更新一下向量库里的那段文字，一秒钟生效，一颗模型旋钮都不用重训！</strong>
        </p>

        <h3>企业最常踩的选型大坑：该用 RAG，还是该做微调（SFT）？</h3>
        <p>很多团队一想让 AI 懂自家业务，第一反应就是“拿公司文档去微调一个专属模型”——这往往是费钱又讨不到好的弯路：</p>
        <DataTable
          no="14-3"
          caption="RAG vs 微调（SFT）：一个管“给参考书”，一个管“改说话习惯”"
          columns={[
            { key: 'dim', label: '对比维度', nowrap: true },
            { key: 'rag', label: 'RAG 外挂知识库（首选）' },
            { key: 'sft', label: '监督微调 SFT（第 10 节）' },
          ]}
          rows={[
            { dim: '核心用途', rag: '让模型知道新事实、公司私有文档、随时变动的资料', sft: '固定特殊的输出格式、行业黑话腔调、特定任务套路' },
            { dim: '像什么', rag: '进考场时发一本最新参考书让它翻', sft: '送去培训班特训三个月改说话习惯' },
            { dim: '资料更新了', rag: '改一下数据库里的那段文本，秒级生效，也能随时删除', sft: '旋钮焊死了没法精准删改，只能重新花钱训练一版' },
            { dim: '防幻觉与溯源', rag: '强：能直接附上“引自哪篇文档第几段”供人核对', sft: '弱：硬背进旋钮的冷门数字依然容易记串、瞎编' },
          ]}
        />
        <Callout kind="note" title="实战选型口诀">
          <p>
            <strong>缺知识、资料常更新、要求标出处 → 无脑先上 RAG；不缺知识，只是嫌它说话格式或语气不对 → 先调提示词，提示词还压不住再考虑 SFT。</strong>
            真实生产系统里，往往先用“提示词 + RAG”就能解决 90% 的业务需求。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="17 行纯 Python 写一个迷你 RAG 检索引擎">
        <p>
          不用任何第三方库，直接把上面表 14-2 的 4 段手册、点积检索、挑出前两名、拼成开卷提示词一气呵成跑出来：
        </p>
        <CodeBlock
          title="迷你 RAG：向量检索 + 组装开卷提示词"
          code={`
manual_chunks = [                                          # 切成小段的公司员工手册（每段配 3 格教学版特征表）
    {"title": "休假制度", "text": "入职满一年享 10 天带薪休假。", "vector": [1.0, 0.0, 0.1]},  # [休假感, 报销感, 考勤感]
    {"title": "差旅餐饮", "text": "出差餐补标准为每天 100 元。", "vector": [0.0, 1.0, 0.0]},   # 只跟报销有关
    {"title": "打卡时间", "text": "工作日早上 9:30 前完成打卡。", "vector": [0.1, 0.0, 1.0]},  # 只跟考勤有关
    {"title": "请假流程", "text": "休假需提前 3 天在系统提交。", "vector": [0.8, 0.0, 0.2]},   # 也跟休假强相关
]                                                          # 资料库准备完毕
question = "我来公司两年了，能休几天假？"                      # 用户提问（注意：字面上没出现“带薪”二字）
question_vector = [0.9, 0.0, 0.1]                          # 提问转成的特征表：休假感很强
scores = []                                                # 记录每段的相似度得分
for chunk in manual_chunks:                                # 逐段用第 6 节的“点积”算相似度
    vec = chunk["vector"]                                  # 取出这一段的特征表
    score = round(question_vector[0] * vec[0] + question_vector[1] * vec[1] + question_vector[2] * vec[2], 2)  # 点积
    scores.append((score, chunk["title"], chunk["text"]))  # 存下（得分，标题，正文）
    print("检索打分 →", chunk["title"], "相似度 =", score)   # 打印每段得分
ranked = sorted(scores, reverse=True)                      # 按相似度从高到低排好
rag_prompt = "请仅根据参考资料回答。\\n资料1：" + ranked[0][2] + "\\n资料2：" + ranked[1][2] + "\\n问题：" + question + "\\n回答："  # 把前两名塞进提示词
print("拼好送进第 ① 站的开卷提示词：\\n" + rag_prompt)          # 模型看着资料就能稳稳答出“10 天”
`}
          output={`
检索打分 → 休假制度 相似度 = 0.91
检索打分 → 差旅餐饮 相似度 = 0.0
检索打分 → 打卡时间 相似度 = 0.19
检索打分 → 请假流程 相似度 = 0.74
拼好送进第 ① 站的开卷提示词：
请仅根据参考资料回答。
资料1：入职满一年享 10 天带薪休假。
资料2：休假需提前 3 天在系统提交。
问题：我来公司两年了，能休几天假？
回答：
`}
        />
        <p>
          真实工程里的 RAG 还会加上“关键词搜索 + 向量搜索混合打分”和“切片重叠留边（防止一句话刚好被从中间劈断）”，但最核心的骨架就是上面这 17 行。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="做知识库应用时绕不开的 RAG 黑话">
        <JargonTable
          rows={[
            { term: 'RAG 检索增强生成', formula: 'Retrieval-Augmented Generation', plain: '先去外部资料库搜出相关段落塞进提示词，再让模型开卷生成答案', step: '三 · 图 14-1' },
            { term: '知识截止期 Knowledge Cutoff', plain: '预训练语料收集截止的那一天，之后的新闻模型闭卷一概不知', step: '一 · 表 14-1 ②' },
            { term: '文档切片 Chunking / Chunk Overlap', plain: '把长文档切成几百字一段；相邻两段故意重复几十个字防切断句子', step: '三 · 第一步' },
            { term: '向量化模型 Embedding Model', plain: '专门负责把一段文字算成一排语义特征数字的小模型', step: '三 · 图 14-2' },
            { term: '向量数据库 Vector Database', plain: '存几百万条“段落原文 + 特征向量”、能在几毫秒内找出点积前几名的数据库', step: '四 · manual_chunks' },
            { term: '语义检索 Semantic Search', plain: '按向量点积搜“意思相近”，区别于按字面匹配搜关键词（BM25）', step: '三 · 表 14-2' },
            { term: '混合检索 Hybrid Search', plain: '语义向量搜索 + 传统关键词搜索一起上，既懂同义词又不漏精确专有名词', step: '四 · 末尾说明' },
            { term: 'Top-k 召回与重排序 Reranking', plain: '先粗筛前 20 段，再用更精细的模型复核挑出最准的前 3 段塞进提示词', step: '三 · 表 14-2 → 图 14-3' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="自测一下：你能帮团队避开“盲目微调”的坑吗？">
        <Feynman
          items={[
            {
              q: '老板听说大模型很火，说：“把咱们公司这一千份产品说明书拿去训练一下大模型，以后新品上市随时让客服问它！”你怎么用两句话给他纠偏？',
              answer: (
                <p>
                  不用花大钱训练模型，该用 RAG（外挂知识库）！把说明书切段存入向量库，客户问什么就实时搜出最相关的两段塞进提示词让模型看着答；
                  这样不仅便宜、能标出引用出处防瞎编，下周产品说明书改一个数字也能一秒同步生效。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '把公司内部文档接入 RAG 后，公网大模型就把我们公司的机密学进它的旋钮里了，别家用户也能问出来。',
                  right: 'RAG 完全不改模型旋钮！参考段落只出现在你这一次 API 请求的临时上下文窗口里，算完就销毁（当然选云服务商时仍要确认对方协议承诺“不拿 API 输入数据做二次训练”）。',
                },
              ],
            },
            {
              q: '既然电脑自带的关键词搜索（像 Ctrl+F）又快又准，为什么 RAG 还要大费周章把每段文字算成词向量？',
              answer: (
                <p>
                  因为用户提问的用词往往和文档原文不一样——用户问“干满两年能歇几天”，制度写的是“入职满一年享十天带薪休假”，Ctrl+F 搜“歇几天”一个字都搜不到；
                  转成特征向量做点积，比的是语义特征，字面不同也能一把找准。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '有了向量检索，传统的关键词搜索就彻底没用了。',
                  right: '搜精确的订单号、型号代码（如 ERR_4029）时，传统关键词搜索反而比向量更准！所以工业界最佳实践是两者结合的“混合检索”。',
                },
              ],
            },
            {
              q: '上了 RAG 之后，AI 依然答错了某道制度题。你应该去怪大模型太笨，还是先查别的地方？',
              answer: (
                <p>
                  先查前面的“检索环节”打印出来的 Top-k 资料！八成情况是文档切太碎把前提条件切丢了，或者真正有答案的那一段压根没排进前几名——
                  卷子上没印这条参考资料，再聪明的大模型也答不出来。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'RAG 既能查静态文档，也能帮我查今天实时的北京气温、帮我在系统里提交请假单。',
                  right: 'RAG 只能翻“提前存进资料库的静态文本”；要查每秒变化的实时接口或真正动手改外部系统的数据，必须给大脑装上手脚——这就是全书最后一节的 Tool Calling 与 Agent！',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
