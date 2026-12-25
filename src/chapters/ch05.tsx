import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, OneLiner, StepFlow, Term, TokenChip,
} from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 5 节　分词 Token：电脑不认汉字，只认编号
 * 因果链：神经网络只会乘加，可输入是汉字 → 必须先变成数字
 *        → 切多大一块？一字一份太碎、一词一份词表爆炸
 *        → 折中：常见的整块、少见的拆碎（BPE 手算两轮）
 *        → 主线：[今天][天气][很] → 1234, 5678, 90
 *        → 副作用：字母被藏进编号，数不清 strawberry 里的 r
 * ═══════════════════════════════════════════════════════ */

/** 图 5-1：分词两步走 */
function TwoSteps() {
  return (
    <div className="space-y-5">
      <StepFlow
        steps={[
          { label: '“今天天气很”', sub: '一串文字' },
          { label: '① 切块', sub: '按词表切', color: 'var(--st-tokenize)' },
          {
            label: (
              <span className="flex gap-1">
                <TokenChip text="今天" tone={1} size="sm" />
                <TokenChip text="天气" tone={2} size="sm" />
                <TokenChip text="很" tone={3} size="sm" />
              </span>
            ),
            sub: '3 个 Token',
          },
          { label: '② 查编号', sub: '同一本词表', color: 'var(--st-tokenize)' },
          {
            label: (
              <span className="flex gap-1">
                <TokenChip text="今天" tone={1} id={1234} size="sm" />
                <TokenChip text="天气" tone={2} id={5678} size="sm" />
                <TokenChip text="很" tone={3} id={90} size="sm" />
              </span>
            ),
            sub: '[1234, 5678, 90]',
          },
        ]}
      />
    </div>
  )
}

/** 图 5-2：你看到的 vs 模型看到的 */
function StrawberryView() {
  const letters = 'strawberry'.split('')
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div>
        <div className="mb-1.5 text-xs font-semibold text-ink-3">你看到的：10 个字母</div>
        <div className="flex flex-wrap gap-1">
          {letters.map((l, i) => (
            <span
              key={i}
              className={`flex h-8 w-7 items-center justify-center rounded border font-mono text-[0.95rem] ${
                l === 'r' ? 'border-rose bg-rose/10 font-bold text-rose' : 'border-line bg-card text-ink'
              }`}
            >
              {l}
            </span>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-xs font-semibold text-ink-3">模型看到的：3 个编号（字母被“封装”在编号里）</div>
        <div className="flex flex-wrap gap-2">
          {[
            ['str', 495],
            ['aw', 672],
            ['berry', 15357],
          ].map(([t, id]) => (
            <span key={t} className="flex flex-col items-center rounded-lg border-2 border-ink/70 bg-paper-2 px-4 py-1.5">
              <span className="font-mono text-[1.05rem] font-bold text-ink">{id}</span>
              <span className="font-mono text-[0.7rem] text-ink-3">（{t}）</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Chapter05() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="神经网络只会乘法加法，可“今天天气很”是一串汉字">
        <p>
          第 3 节说过，神经网络里的每个神经元只会做三件事：乘一乘、加一加、过筛子。它吃进去的必须是<strong>数字</strong>。
          可我们交给接龙机的是
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
          </span>
          这样一串汉字。拿“天”去乘以权重 0.5，是什么意思？
        </p>
        <CodeBlock
          title="对文字做“乘法”会发生什么"
          code={`
word = "天"                  # 一个汉字
print(word * 3)              # 文字乘以整数：只会把它复制 3 遍
print(word + "气")           # 文字加文字：只会把它们拼起来
`}
          output={`
天天天
天气
`}
        />
        <p>
          在 Python 里，文字“乘以 3”只是复制三遍，“加”只是拼接，根本不是算术；要是写 <code>"天" * 0.5</code>，程序会直接报错。
          所以流水线的第一件事，就是<strong>把文字变成数字</strong>。
        </p>
        <p>
          你可能知道，电脑内部早就给每个汉字分配了一个编码，比如“天”是 22825。直接用它行不行？问题在于另一个更麻烦的选择：
          <strong>到底以多大的块为单位？</strong>
        </p>
        <DataTable
          no="5-1"
          caption="两种最直接的切法，各有硬伤"
          columns={[
            { key: 'way', label: '切法', nowrap: true },
            { key: 'cut', label: '“今天天气很”被切成', mono: true },
            { key: 'bad', label: '硬伤' },
          ]}
          rows={[
            { way: '一个字一份', cut: '今 / 天 / 天 / 气 / 很', bad: '太碎：单个“天”分不清是“今天”还是“天气”；英文更惨，strawberry 要切成 10 个字母，句子变得极长' },
            { way: '一个词一份', cut: '今天 / 天气 / 很', bad: '词表爆炸：人名、地名、新词（“内卷”“yyds”）层出不穷，词表永远收不全，遇到没见过的词只能标成“不认识”' },
          ]}
        />
        <Callout kind="problem" title="卡点总结">
          <p>
            我们需要两样东西：一是把文字换成数字的<strong>对照表</strong>；二是一种<strong>不太碎、也不会爆炸</strong>的切法，
            既能让常见的词保持完整，又能对付从没见过的新词。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="按一本词表切块，再把每块换成编号">
        <OneLiner>
          <strong>
            分词 = 用一本事先定好的<Term id="vocabulary">词表</Term>，把文字切成一个个小块（叫 <Term id="token">Token</Term>），再把每块换成它在词表里的编号。
          </strong>
          从这一站开始，流水线后面的所有零件都只和编号打交道，再也看不到汉字。
        </OneLiner>

        <Analogy
          title="餐厅点菜单上的菜号"
          scene={
            <>
              <p>
                你对服务员说“一份宫保鸡丁、一碗米饭”，服务员在单子上写的是“<b>23 号、5 号</b>”。后厨根本不听你怎么描述菜名，
                只看编号做菜；菜做好端出来，再按编号对回菜名。
              </p>
              <p>菜单就是词表，菜号就是 Token 编号，后厨就是后面的流水线。</p>
            </>
          }
          limit={
            <>
              <p>
                菜单上一道菜一个编号，切法固定；分词的“菜”却可大可小：<strong>常见的词整块一个编号，生僻的词拆成几块</strong>，
                最坏情况下拆到单个字甚至单个字节，所以永远不会出现“没这道菜”。
              </p>
              <p>
                另外，菜单是老板一条条定的；词表却是用统计方法从海量文本里<strong>自动“长”出来的</strong>。
                还有一点要记住：23 号和 24 号菜不一定相似，Token 编号也一样，编号大小没有任何意义（这正是下一节的卡点）。
              </p>
            </>
          }
          ground={
            <>
              <p>
                在电脑里，词表就是一个 Python 字典，例如 <code>{'{"今天": 1234, "天气": 5678, "很": 90, …}'}</code>，
                一般有几万到十几万条。分词的结果是一个整数列表 <code>[1234, 5678, 90]</code>。
                另外还有一本反过来的字典“编号 → 小块”，第 ⑥ 站选出编号 321 以后，就靠它翻译回“好”字。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="词表怎么“长”出来，“今天天气很”怎么被切开">
        <h3>第一步：词表是怎么“长”出来的</h3>
        <p>
          主流做法叫 <Term id="bpe">BPE</Term>（字节对编码），思路非常朴素：<strong>从单个字出发，反复把最常挨在一起的两块合并成一块</strong>。
          我们用一个只有 5 句话的小语料手算两轮：
        </p>
        <p className="text-center font-mono text-[0.92rem] text-ink-2">今天天气很好 · 今天天气不错 · 天气很热 · 今天很冷 · 天气不错</p>
        <p>一开始每个字都是单独一块。数一数所有句子里“相邻两块”出现了几次：</p>
        <DataTable
          no="5-2"
          caption="第 1 轮：统计相邻两块的出现次数"
          highlightRows={[0]}
          columns={[
            { key: 'pair', label: '相邻两块', align: 'center', mono: true },
            { key: 'n', label: '出现次数', align: 'center' },
            { key: 'where', label: '出现在哪些句子' },
          ]}
          rows={[
            { pair: '天 + 气', n: '4', where: '今天天气很好、今天天气不错、天气很热、天气不错' },
            { pair: '今 + 天', n: '3', where: '今天天气很好、今天天气不错、今天很冷' },
            { pair: '天 + 天', n: '2', where: '今天天气很好、今天天气不错' },
            { pair: '气 + 很 / 气 + 不 / 不 + 错', n: '各 2', where: '……' },
            { pair: '其他组合', n: '各 1', where: '……' },
          ]}
        />
        <p>
          “天 + 气”出现最多（4 次），于是把它合并成一个新块“天气”，加进词表。合并以后重新数一遍，这次“今 + 天”以 3 次排第一，
          再合并成“今天”：
        </p>
        <DataTable
          no="5-3"
          caption="每合并一轮，句子就少几块，词表就多一个词"
          columns={[
            { key: 'round', label: '轮次', nowrap: true },
            { key: 'merge', label: '合并', align: 'center' },
            { key: 'cut', label: '“今天天气很好”此时被切成', mono: true, highlight: true },
          ]}
          rows={[
            { round: '开始', merge: '—', cut: '今 / 天 / 天 / 气 / 很 / 好（6 块）' },
            { round: '第 1 轮', merge: '天 + 气 → 天气', cut: '今 / 天 / 天气 / 很 / 好（5 块）' },
            { round: '第 2 轮', merge: '今 + 天 → 今天', cut: '今天 / 天气 / 很 / 好（4 块）' },
          ]}
        />
        <p>
          真实的分词器在海量文本上把这个过程重复几万次，直到词表达到预定大小（比如 10 万）。结果是：
          <strong>越常见的词越早被合并成整块，生僻词则保持拆碎的样子</strong>。因为单个字始终留在词表里，
          再怪的新词也能拆成单字，永远不会“不认识”。
        </p>

        <h3>第二步：切块 + 查编号</h3>
        <p>词表定好以后，分词就是两步：先尽量按长块切，再查出每块的编号。主线例句经过这一站，就变成了三个整数：</p>
        <Figure no="5-1" caption="主线例句流过第 ② 站：文字 → 3 个 Token → 3 个编号（编号为示意）">
          <TwoSteps />
        </Figure>
        <p>
          注意，Token 不等于“字”，也不等于“词”。在不同模型的词表里，同一句话可能切得不一样；英文里一个 Token 常常是半个单词。
          我们在第 4 节一直说“猜下一个字”，严格说是<strong>猜下一个 Token</strong>，“好”恰好是一个单独的 Token，编号 321。
        </p>

        <h3>第三步：为什么 AI 数不清 strawberry 里有几个 r</h3>
        <p>
          问 AI “strawberry 里有几个 r？”，不少模型（尤其是早几年的）曾经自信地回答“2 个”。原因就在分词：在它眼里，这个单词从来不是 10 个字母，而是 3 个编号。
        </p>
        <Figure no="5-2" caption="字母被“封装”进编号，模型无法直接看到每个字母（切法和编号为示意）">
          <StrawberryView />
        </Figure>
        <p>
          要回答“几个 r”，模型得凭记忆回想“编号 15357 那一块里有两个 r，编号 495 那一块里有一个 r”，再把它们加起来。
          这就像让你只看菜号“23 号”，说出宫保鸡丁里放了几粒花生——不是做不到，而是信息根本不在你眼前，只能靠回忆，容易出错。
          同样的原因，AI 在倒着拼写单词、数字数、做字谜时也常常翻车。
        </p>

        <h3>顺便一提：Token 是 AI 世界的“计量单位”</h3>
        <ul>
          <li><b>计费：</b>调用 AI 的 API 一般按 Token 数收费，输入、输出都算。</li>
          <li><b>长度上限：</b>模型一次能读多长的文字，也按 Token 计算（第 12 节的上下文窗口）。</li>
          <li><b>中英文不一样：</b>同样的意思，中文和英文切出来的 Token 数可能不同，具体取决于模型的词表。</li>
        </ul>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="一个能切中文、也能切英文的迷你分词器">
        <p>
          下面的 <code>tokenize</code> 函数用的是“先试长块、再试短块”的切法：从左往右，每次尽量切下词表里最长的那一块。
          词表里放了主线用到的词，也放了 strawberry 的三块。
        </p>
        <CodeBlock
          title="迷你分词器：文字 → 小块 → 编号"
          code={`
vocab = {"今天": 1234, "天气": 5678, "很": 90, "好": 321, "今": 11, "天": 12, "气": 13,   # 词表：小块 → 编号
         "str": 495, "aw": 672, "berry": 15357}            # 英文单词也被切成小块（编号为示意）
def tokenize(text):                                        # 分词：文字 → 小块 + 编号
    pieces = []                                            # 切出来的小块
    ids = []                                               # 每块对应的编号
    i = 0                                                  # 当前读到第几个字符
    while i < len(text):                                   # 一直读到末尾
        for size in [5, 4, 3, 2, 1]:                       # 先试长的块，再试短的（尽量整块切）
            piece = text[i:i + size]                       # 从位置 i 往后取 size 个字符
            if piece in vocab:                             # 词表里有这一块
                pieces.append(piece)                       #   记下这一块
                ids.append(vocab[piece])                   #   记下它的编号
                i = i + size                               #   往后跳过这一块
                break                                      #   不用再试更短的了
    return pieces, ids                                     # 返回切法和编号
for text in ["今天天气很", "strawberry"]:                    # 试两个输入
    pieces, ids = tokenize(text)                           # 分词
    print(text, "→ 切成", pieces, "→ 编号", ids)              # 打印结果
print("strawberry 里有", "strawberry".count("r"), "个 r；模型只看到", len(ids), "个编号：", ids)  # 字母藏进了编号里
`}
          output={`
今天天气很 → 切成 ['今天', '天气', '很'] → 编号 [1234, 5678, 90]
strawberry → 切成 ['str', 'aw', 'berry'] → 编号 [495, 672, 15357]
strawberry 里有 3 个 r；模型只看到 3 个编号： [495, 672, 15357]
`}
        />
        <p>
          跟着走一遍“今天天气很”：从第 0 个字开始，先试 5 个字“今天天气很”，词表里没有；再试 4 个字、3 个字，都没有；
          试到 2 个字“今天”，有了，记下 1234，跳到第 2 个字继续。真实分词器还会兜底：哪怕遇到一个词表里完全没有的字，也会拆成更小的单位，
          所以永远不会卡住（这段迷你代码为了简短省略了兜底）。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="分词相关的黑话">
        <JargonTable
          rows={[
            { term: 'Token / 词元', plain: '模型处理文字的最小单位，可能是字、词或半个英文单词', step: '三 · 图 5-1' },
            { term: '分词 / 分词器 Tokenization / Tokenizer', plain: '切块 + 查编号的过程 / 工具', step: '三 · 第二步' },
            { term: '词表 Vocabulary', formula: 'vocab size ≈ 5 万 ~ 20 万', plain: '“小块 → 编号”的对照表；词表大小 = 有多少条', step: '四 · vocab 字典' },
            { term: 'Token ID', plain: 'Token 在词表里的编号', step: '三 · [1234, 5678, 90]' },
            { term: 'BPE 字节对编码', plain: '反复合并最常相邻的两块，自动“长”出词表', step: '三 · 表 5-2、5-3' },
            { term: '子词 Subword', plain: '介于字母和单词之间的小块，比如 str、aw、berry', step: '三 · 图 5-2' },
            { term: '编码 / 解码 Encode / Decode', plain: '文字 → 编号 / 编号 → 文字', step: '二 · 落回电脑里' },
            { term: '特殊 Token Special Token', formula: '<bos>  <eos>', plain: '词表里专门表示“开头”“结束”等记号的编号，第 4 节的“[结束]”就是它', step: '第 4 节 · 图 4-2' },
            { term: '未知词 OOV / [UNK]', plain: '词表里没有的词。BPE 能拆到单字或字节，基本消灭了这个问题', step: '一 · 表 5-1' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="你能讲清楚 Token 吗？">
        <Feynman
          items={[
            {
              q: '朋友问：“大家老说的 Token 到底是啥？为什么不直接一个字一个字处理？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  Token 是模型处理文字的小块，模型先按一本词表把文字切块，再把每块换成编号，后面全程只算编号。
                  不直接一字一份，是因为太碎、句子太长；也不一词一份，是因为词表会无限膨胀。折中方案是常见词整块、生僻词拆碎。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '1 个 Token 就是 1 个汉字（或 1 个英文单词）。',
                  right: 'Token 的大小取决于词表：常见词可能整块一个 Token，生僻字可能被拆成好几个，英文单词常常被切成两三块。',
                },
              ],
            },
            {
              q: '为什么能写代码、能解数学题的 AI，会数错 strawberry 里有几个 r？',
              answer: (
                <p>
                  因为它看到的不是 10 个字母，而是 str、aw、berry 这 3 个编号。字母被封装在编号里，它只能凭记忆回想每一块怎么拼，
                  再把 r 加起来，这一步很容易出错。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'AI 数不清字母，说明它根本不聪明。',
                  right: '这是分词方式带来的“视力盲区”，不代表推理能力差。如果把单词拆成一个个字母再问，它通常就能数对。',
                },
              ],
            },
            {
              q: '“今天”的编号是 1234，“天气”是 5678。编号越接近，意思就越接近吗？',
              answer: (
                <p>
                  不是。编号只是在词表里的位置，就像菜号，23 号和 24 号菜可以毫无关系。编号本身不带任何“意思”，
                  所以流水线下一站要给每个编号配一份真正能表达意思的“特征表”。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '把编号直接送进神经网络就行了。',
                  right: '编号的大小没有意义，直接拿去乘加会误导模型（编号大的词影响反而更大）。这正是第 6 节要解决的问题。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
