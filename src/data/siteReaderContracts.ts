export type ReaderAttentionMode = 'focus' | 'choice' | 'reference' | 'operational' | 'narrative' | 'comparison';

export interface FirstViewportBudget {
  maxInteractive: number;
  maxHeadings: number;
  maxTextChars: number;
}

export interface SiteReaderContract {
  id: string;
  sourceRoute: string;
  samplePath: string;
  attentionMode: ReaderAttentionMode;
  audience: string;
  primaryTask: string;
  firstViewportGoal: string;
  mustStayVisible: string;
  nextStep: string;
  firstViewportSelector?: string;
  firstViewportBudget?: FirstViewportBudget;
  redirectsTo?: string;
}

const audience = '第一次访问、不了解项目内部代号，但具备普通技术阅读能力的读者';
const c = (
  id: string,
  sourceRoute: string,
  samplePath: string,
  attentionMode: ReaderAttentionMode,
  primaryTask: string,
  firstViewportGoal: string,
  mustStayVisible: string,
  nextStep: string,
  firstViewportSelector?: string,
  firstViewportBudget?: FirstViewportBudget,
): SiteReaderContract => ({ id, sourceRoute, samplePath, attentionMode, audience, primaryTask, firstViewportGoal, mustStayVisible, nextStep, firstViewportSelector, firstViewportBudget });

// Reading entries keep their existing task links plus one collapsed contents control.
// Compact paper headers allow the first substantive chapter into view; do not restore blank-screen spacers.
export const SITE_READER_CONTRACTS = [
  c('agent-reader', '/agent/', '/agent/', 'reference', '让阅读 Agent 从现有科研目录定位问题、论文和实验，而不虚构结果', '先知道 Agent 只能得到导航摘要和证据边界，不能因为能复制目录就宣称读取了原始实验', '所有研究数字和状态仍由原页面及科研收据验证；网站登录、模型数据和执行授权互相独立', '复制已审核的科研入口并进入具体报告'),
  c('handbook', '/handbook/', '/handbook/', 'reference', '在 OpenEVO 内找到可检索的操作文档', '保留全站研究导航，分清网站导航与手册目录，再选择 Harness 或 GPU 操作说明', '文档存在不代表实验已运行或已有 GPU 权限', '阅读操作说明或返回开发与研究页面', '.sl-markdown-content'),
  c('handbook-harness', '/handbook/agent-harness/', '/handbook/agent-harness/', 'operational', '核对从 Prompt 到实际执行的各层', '在共享网站导航下理解三项执行核验', '文档不能证明每次会话正确执行', '核对 GitHub 当前标准或返回手册', '.sl-markdown-content'),
  c('handbook-gpu', '/handbook/openevo-gpu/', '/handbook/openevo-gpu/', 'operational', '找到 GPU 调度的当前规则入口', '先知道调度需要适用权限，再阅读权威操作规则', '文档和排队均不授予执行或删除权限', '查看当前权威规则或返回手册', '.sl-markdown-content'),
// Home is intentionally a two-level reading entry: one primary research-question H1
// and the visibly subordinate Current answer H2 beginning the next section.
// Exact-head 486afae Chromium screenshots (440x956 / 1440x1000, both themes)
// show 30/41px second headings well below the H1 and one primary CTA.
// Do not restore blank min-height to hide that natural chapter, and do not
// expand interactive/text budgets or global heading budgets. The scoped
// Playwright hierarchy witness enforces the actual H1/H2 visual separation.
  c('home', '/', '/', 'narrative', '用最短路径理解 SEED × OpenEvo 正在研究什么、目前能说到哪里，以及下一步从哪条研究入口继续', '先看到一个具体研究问题：公平比较要固定同一 Base Model 与任务；明确 3B 属对照设计、7B 和 1.7B 属其他实测，再进入当前结果或研究解释', '首页只复述已经由结果页和实验页拥有的科学边界：7B 同题测量仍包含无差异、三组 1.7B 冻结终评可描述性同题比较但动态 α+β 未运行、SEED 与 OpenEvo 方法对方法公平比较仍未完成', '先看当前证据，再到唯一实验目录、研究解释或复现实验继续；首页不重复完整实验目录', '.mission-hero__lede', { maxInteractive: 2, maxHeadings: 2, maxTextChars: 560 }),
  c('recent-challenges', '/research/seed-openevo/recent-challenges/', '/research/seed-openevo/recent-challenges/', 'narrative', '对 OpenEVO 科研进展感兴趣的读者：判断已有哪些可核查发现、如何处理失败，以及还缺哪些验证', '理解把任务经验写入模型的研究目标、两项局部实测发现与局限，并知道长期独立复现尚未完成', '40 条封存记录不是40个独立成功实验；H1.43提前终止且无终评；开发题、局部因果与长期泛化分开；不宣称方法优势或长期泛化已经成立', '核查关键证据及实验全表，查看近期验证和三分钟科研要点', '.intro .lead', { maxInteractive: 2, maxHeadings: 2, maxTextChars: 680 }),
  c('not-found', '/404/', '/404/', 'reference', '知道当前地址不存在并安全返回有效入口', '明确页面不存在，而不是让读者误以为内容加载失败', '错误状态和返回路径', '返回首页或主要导航'),
  c('development', '/development/', '/development/', 'reference', '理解 OpenEVO 用哪些工具开发、验收和上线，以及当前 CI 为什么这样分工', '先看到 GitHub → GitHub Actions 双门禁 → 合并 main → 默认手动发布受 Vercel Authentication 保护的 Production；Cloudflare Access 是备用站', 'public-ci-gate 验证代码和真实浏览器，cloudflare-artifact-gate 只做无部署构建检查；普通 PR / main 不自动发布。Vercel Authentication 是默认手动 Production，Cloudflare Access 是备用；CircleCI / Mac 仅供故障恢复。实际站点版本和登录保护以实时供应商证据为准', '继续看每个工具的职责和一次改动怎样上线', '.development-hero .lede', { maxInteractive: 1, maxHeadings: 2, maxTextChars: 520 }),
  c('models-index', '/models/', '/models/', 'choice', '从模型目录中找到适合继续查看的模型', '先知道这是模型目录以及如何筛选', '目录对象与筛选含义', '开始筛选或选择其他浏览方式', '.models-entry .button-primary', { maxInteractive: 2, maxHeadings: 1, maxTextChars: 420 }),
  c('model-detail', '/models/[id]/', '/models/kimi-k2-thinking/', 'reference', '确认一个模型是什么、能否用于当前实验', '先认出模型身份和最影响实验决策的事实', '来源、许可与实验约束', '检查研究摘要，再按需展开引用和页内导航', '.model-detail-quickfacts', { maxInteractive: 4, maxHeadings: 2, maxTextChars: 720 }),
  c('families', '/families/', '/families/', 'choice', '按模型家族理解可选模型关系', '先知道家族页在组织什么对象', '家族关系不是性能结论', '选择家族或具体模型'),
  c('compare', '/compare/', '/compare/', 'comparison', '并排比较模型差异以支持实验决策', '先看到比较双方和真正改变实验的维度', '缺失数据与不可比边界', '保留候选或回到实验工作台'),
  c('papers-index', '/papers/', '/papers/', 'choice', '找到与实验问题相关的论文', '先知道论文目录覆盖什么研究证据', '论文报道与本地复现不是同一证据层', '开始查找论文', '.papers-entry .button-primary', { maxInteractive: 1, maxHeadings: 1, maxTextChars: 400 }),
  c('paper-detail', '/papers/[id]/', '/papers/metagpt/', 'reference', '理解一篇论文做了什么以及本项目能复现什么', '先认出论文主张、方法和本项目关系', '论文原始主张与本地验证边界', '检查模型角色、设置或复现路径'),
  c('guide', '/guide/', '/guide/', 'choice', '找到适合自己的复现入口', '先理解 Agent 轨迹与 SEED / OpenEvo 的关系，再选择继续学习或直接看结果', '不同复现等级不能混写', '进入 Agent 流程或 WebShop 结果', '.guide-primary .button-primary', { maxInteractive: 3, maxHeadings: 2, maxTextChars: 480 }),
  c('guide-today', '/guide/today/', '/guide/today/', 'reference', '查阅历史四卡复现材料并找到当前实验指南', '先看到2026-08-12历史日期和不再代表当前环境的边界', '历史运行记录不能成为新的实验授权；当前状态需要回到实际科学仓库', '打开历史preflight或当前复现指南'),
  c('landscape', '/landscape/', '/landscape/', 'choice', '在模型与研究版图中找到相关对象', '先知道这张图按什么维度组织信息', '目录关系不等于能力排序', '进入模型关系总览', '.landscape-entry .button-primary', { maxInteractive: 1, maxHeadings: 1, maxTextChars: 400 }),
  c('methodology', '/methodology/', '/methodology/', 'reference', '理解站点如何区分事实、推断和未知', '先认出证据等级和比较边界', '未知必须保持未知', '按方法规则返回具体研究页面'),
  c('workspace', '/workspace/', '/workspace/', 'operational', '把模型、资源和实验约束组合成可执行决策', '先明确研究目标、模型角色、资源限制和开始入口', '约束与证据不能被自动补猜', '开始填写实验条件', '.workspace-primary .button-primary', { maxInteractive: 1, maxHeadings: 1, maxTextChars: 420 }),
  c('data-status', '/data-status/', '/data-status/', 'reference', '判断站点数据的更新时间和可信范围', '先知道哪些数据已核验、哪些仍未知', '新鲜度和来源边界', '回到受影响的数据或页面'),
  c('lab', '/lab/', '/lab/', 'operational', '理解实验服务器资源与可安全操作范围', '先看到 8×RTX5090、约 1 TiB RAM、160 线程和共享授权边界', '共享硬件、授权和所有权边界', '继续查看服务器概况', '.lab-intro .lede', { maxInteractive: 0, maxHeadings: 1, maxTextChars: 520 }),

  c('flow', '/research/seed-openevo/flow/', '/research/seed-openevo/flow/', 'comparison', '在相同概念维度上理解 SEED 与 OpenEVO 两阶段学习的共同点和技术差异', '先认出两者都有外部教师引导的 Stage 1 初始参数学习，再看 Stage 2 怎样利用内部反馈继续学习', '同一抽象步骤不等于同一算法；两阶段都有参数学习；机制比较不是实验成绩或因果优势结论', '按同行对照进入两阶段方法图，再看单独方法页与公平比较条件', '.mission-hero__lede', { maxInteractive: 1, maxHeadings: 2, maxTextChars: 520 }),
  c('flow-server', '/research/seed-openevo/flow/server/', '/research/seed-openevo/flow/server/', 'operational', '用一个例行维护入口安全推进服务器健康扫描、实验收尾和空间回收提案', '先看到 2026-09-15 22:10 的静态快照约有 0.99 TiB 可用、当前不用扩容，以及下一步先归档和验证恢复', '静态快照不是实时监控；远端可恢复不等于本地可删除；删除与公开可见性变化都必须单独批准；未合并草稿不能替代正式规则', '复制例行维护指令；需要时再选择三个单步入口', '.server-hero__status', { maxInteractive: 4, maxHeadings: 1, maxTextChars: 1050 }),
  { ...c('flow-base-model', '/research/seed-openevo/flow/base-model/', '/research/seed-openevo/flow/base-model/', 'reference', '从旧模型说明地址进入 Qwen2.5-3B-Instruct 的唯一模型记录', '直接到模型详情中的 SEED / OpenEVO 实验设置', '旧 URL 只做兼容迁移；模型身份与复现实验字段只维护一份', '继续查看模型记录或返回实验流程', '.model-detail-intro'), redirectsTo: '/models/qwen2-5-3b-instruct/' },
  c('flow-seed', '/research/seed-openevo/flow/seed/', '/research/seed-openevo/flow/seed/', 'narrative', '理解 SEED 是什么，以及它怎样把 Agent 自己的任务轨迹变成参数更新', '先知道 SEED 是用任务轨迹继续训练 policy 的方法，再看 Stage 1 / Stage 2 的输入、处理和输出', '论文方法与本地实现边界', '继续查看两阶段学习循环、benchmark 或对照实验', '.plain-detail__header p'),
  c('flow-openevo', '/research/seed-openevo/flow/openevo/', '/research/seed-openevo/flow/openevo/', 'narrative', '理解 OpenEvo 是什么，以及一次任务的证据怎样经过验证后影响后续任务', '先知道 OpenEvo 是跨任务演化框架，再看证据、演化方法、验证和 successor revision 的顺序', '机制说明不能升级成效果结论；任务内行为与任务后演化边界必须分开', '继续看任务边界、演化载体或具体实验', '.plain-detail__header p'),
  c('flow-benchmarks', '/research/seed-openevo/flow/benchmarks/', '/research/seed-openevo/flow/benchmarks/', 'comparison', '理解 ALFWorld 与 WebShop 分别测什么', '先区分两个 benchmark 的任务和评分对象', '不同 benchmark 的分数不能直接混比', '进入具体环境说明'),
  c('flow-webshop', '/research/seed-openevo/flow/webshop/', '/research/seed-openevo/flow/webshop/', 'reference', '理解 WebShop 是什么、为什么它是本研究的 Web Agent benchmark，以及 SEED 使用什么 WebShop 设置', '直接认出这是 AI 在模拟商店里完成真实购物要求的研究环境；看见一张具体购物清单和从购物体验到评分比较的四段路线', '论文报告、released code 默认值和论文最终 exact 128-task manifest 的未知边界必须分开', '按目录进入 Agent 交互、任务生成与划分、评分和公平比较', '.plain-detail__header p'),
  c('flow-alfworld', '/research/seed-openevo/flow/alfworld/', '/research/seed-openevo/flow/alfworld/', 'reference', '理解 ALFWorld 是什么、它测什么，以及 success / task-family rate / macro-average 怎样解释', '先认出 ALFWorld 是文本化具身任务 benchmark，并知道本研究怎样解释它的成功指标', 'ALFWorld 成功率语义独立于 WebShop normalized Score / exact Success', '继续看世界状态、动作前置条件和交互过程', '.plain-detail__header p'),
  c('flow-loops', '/research/seed-openevo/flow/loops/', '/research/seed-openevo/flow/loops/', 'narrative', '理解经验、反馈和参数更新怎样形成循环', '先看到循环的真实输入输出而不是抽象口号', '循环存在不等于已经证明持续提升', '进入对应实验验证'),
  c('flow-sd-lora', '/research/seed-openevo/flow/sd-lora/', '/research/seed-openevo/flow/sd-lora/', 'narrative', '理解筛选后的成功轨迹怎样训练成候选 LoRA 参数，以及训练和下一轮采用为什么是两件事', '先看到每题只取最早一条通过检查的成功，SD-LoRA 在两批任务之间训练候选参数，DirectApply / 历史 GDR-v1 只是后续准入规则', '当前 WebShop 实现每轮最多回放 64 条旧经验，因此不是原论文 rehearsal-free 协议；旧方向不被重写也不保证任务分数持续提升；候选训练与准入必须分开', '比较普通 LoRA 与 SD-LoRA，再沿 128 次任务尝试进入真实更新和准入流程', '.sdlora-intro__lede'),

  c('study-briefing', '/research/seed-openevo/study/briefing/', '/research/seed-openevo/study/briefing/', 'narrative', '用固定 16:9 HTML 演讲稿讲清 OpenEVO 暑期实验怎样从 7B 结果推进到更窄的科学问题', '先看到当前结果和 evaluation protocol 边界，再回到最早 7B，沿旧 gate、64-component、失败诊断、3B、Task Vector、GDR 与 DirectApply 追踪判断怎样改变', 'SEED 论文值与 OpenEVO 本地终评不是同协议胜负；3B 仍无同口径冻结终评；DirectApply 已完成自己冻结的 128 题 final，但历史 GDR final 不是同一题集', '沿时间线理解哪些小实验排除了错误解释，以及当前为什么转向更新准入和参数机制', '#briefing-title'),
  c('study-briefing-technical', '/research/seed-openevo/study/briefing/technical-notes/', '/research/seed-openevo/study/briefing/technical-notes/', 'reference', '按需查看汇报背后的完整技术推导与实验严谨性证据', '先知道主汇报只保留科研判断，本页负责展开负向实验、Task Vector、GDR/DirectApply 和复现边界', '技术页可以保留 SHA、重复性和完整公式，但这些默认不抢占主演讲；DirectApply final 已完成，但不同 final panel 的 GDR / DirectApply 结果仍不得写成算法胜负', '展开感兴趣的技术段落，或返回暑期考核汇报', '.technical-intro'),
  // This research essay deliberately shows the focal H1 question plus one immediately following H2 with its three measured/bounded answers. Phone browser verified exactly two, not competing headings; keep other first-screen targets bounded.
  c('study-openevo-methods', '/research/seed-openevo/study/openevo-methods/', '/research/seed-openevo/study/openevo-methods/', 'narrative', '第一篇详解 OpenEVO 参数记忆的普通更新、固定容量和历史写入控制方法', '先清楚 OpenEVO 如何积累经验，再解释 LoRA 和三种方法的统一机制图', '概念公式不能冒充 runtime；rank8 与长期 rank32/128 属于不同参数，独立 Gated Delta 研究不能伪装成第四条长跑', '阅读方法后进入第二篇L 学长研究问题，再进入第三篇回应实验', '.evo-article__lede', { maxInteractive: 3, maxHeadings: 2, maxTextChars: 760 }),
  c('study-parameter-memory-report', '/research/seed-openevo/study/parameter-memory-report/', '/research/seed-openevo/study/parameter-memory-report/', 'narrative', '第一次了解 OpenEVO 参数长期记忆的读者：先明白容量与能力的取舍及已有证据', '目录先行，接着看到 Q04 rank32 与 rank128 的文件和 Task Score 比较及不确定性', '两个容量同属固定状态；后八轮不是完整长期对照，区间跨零不等于等价，SEED 也非同协议排名', '读完阶段结论后分别进入机制、十问和完整科研收据', '.stage-report__lede', { maxInteractive: 8, maxHeadings: 2, maxTextChars: 760 }),
  c('study-parameter-memory-results', '/research/seed-openevo/study/parameter-memory-results/', '/research/seed-openevo/study/parameter-memory-results/', 'narrative', '同时管理多项课题、未跟进近期实验的导师：先判断最重要的发现、还缺的证据与下一轮研究选择，再按 Q01–Q10 查完整来源', '首读直接看到 Q04 的容量缩减及其不确定性、Q07 的局部方向因果、Q03/Q10 尚无正式验证结果和下一步建议；不必先读十份技术日志', '同一128题终评不是完全受控三臂比较，rank32后段1024次与终评不同；未完成的 SEED、文字状态因果和新任务复现必须明确写未知', '先检查十项回应，再深入固定终评、容量、beta与参数方向，并在底部核查每问原始记录', '.evo-article__lede', { maxInteractive: 2, maxHeadings: 2, maxTextChars: 760 }),
  c('study-advisor-ten', '/research/seed-openevo/study/advisor-questions/', '/research/seed-openevo/study/advisor-questions/', 'narrative', '第二篇专门讲L 学长提出的研究问题背景、科学意义和问题关系', '首屏交代会议六个原始方向拆成Q01–Q09并在会后增加Q10，本文不直接公布实验答案', 'Q10 不冒充L 学长逐字提问；这页只能介绍研究问题的背景和意义，不能重复第三篇的实测分数、图表与因果判断', '按目录理解原始六方向及整理后十问，再到第三篇逐项查看我们的实验回应', '.evo-article__lede', { maxInteractive: 4, maxHeadings: 2, maxTextChars: 760 }),
  c('study-muon-update', '/research/seed-openevo/study/muon-update/', '/research/seed-openevo/study/muon-update/', 'narrative', '理解 Muon 矩阵更新几何是否可能用于 OpenEVO 的低秩持续学习，区分 Q07/Q17 已测证据、历史 NS 反例和新方法假设', '首屏看到已有局部参数方向行为证据以及 Muon-inspired OpenEVO 尚无正式 WebShop 任务能力结果', 'Muon 的 Newton–Schulz 不是现有 Bounded top-r SVD 的等价替代；Q07 Bounded OFF 与 Q17 DirectApply 的权重身份不同；任何新方法胜负为 NOT RUN', '在保持 Bounded rank 和任务评测协议的前提下比较可行几何候选、范数对照与真实新任务，按需打开原始收据和 Notion', '.evo-article__lede', { maxInteractive: 5, maxHeadings: 1, maxTextChars: 720 }),
  c('study', '/research/seed-openevo/study/', '/research/seed-openevo/study/', 'choice', '沿唯一实验目录理解 OpenEVO × WebShop 的研究演进，或按研究专题查找', '先认出实验目录的对象与用途；文章、最近一组实验与专题入口可按需展开；七次主要实验保持同一演进，和L 学长开会仍是历史问题节点', '七个主实验父项与会议历史保留；手机和桌面均能展开每组问题、改动、结果边界及全部子页；05 的 SD-LoRA 加速是中性集合，两条路线说明是解释入口而不是第三个 treatment；SD-LoRA v2 只属于 Stable Reduction，Bounded Online Recurrence 保持独立；06 的普通 OpenEVO 是历史独立前驱，Bounded 与 β-gating（α 固定为 1）才是匹配对照；dynamic α + dynamic β 未运行', '沿实验目录进入原始结果、分析与证据；需要运行时进入复现实验', '.study-hero__lede', { maxInteractive: 11, maxHeadings: 2, maxTextChars: 900 }),
  { ...c('study-design', '/research/seed-openevo/study/design/', '/research/seed-openevo/study/design/', 'reference', '知道旧训练设计地址已经迁移，并进入新的唯一设计位置', '先看到训练设计已并入流程理解图，而不是误以为这是第二套设计页面', '旧 URL 只做兼容跳转；真正设计内容只有一个语义 owner', '进入流程理解图中的训练设计', '#training-design-title'), redirectsTo: '/research/seed-openevo/flow/' },
  c('study-run', '/research/seed-openevo/study/run/', '/research/seed-openevo/study/run/', 'operational', '知道当前实验怎样运行以及下一步能做什么', '先确认授权边界与持久工作区，再从 Gate 01 开始', '技术能力不等于项目授权；真实服务器身份与路径必须从私有运行文档解析', '从 Gate 01 开始复现', '.run-primary', { maxInteractive: 2, maxHeadings: 2, maxTextChars: 720 }),
  c('study-results', '/research/seed-openevo/study/results/', '/research/seed-openevo/study/results/', 'focus', '快速抓住当前最重要实验结论和证据边界', '先看到同一 128 题评测还没有证明稳定优势', '完整成功数相同、统计范围包含无差异以及执行授权边界必须首层可见', '进入这轮 128 题机器证据', '.results-primary', { maxInteractive: 2, maxHeadings: 1, maxTextChars: 900 }),
  c('result-note', '/research/seed-openevo/study/results/[note]/', '/research/seed-openevo/study/results/current-conclusion/', 'narrative', '理解一个结果问题的现象、原因、证据与边界', '先看到该结果主题和直接结论', '历史记录、测量无效和未运行状态不能混写', '继续证据或返回结果目录'),
  c('result-3b-self', '/research/seed-openevo/study/results/3b-self-analysis/', '/research/seed-openevo/study/results/3b-self-analysis/', 'focus', '理解 3B self 分析的主要发现', '先看到结果对象和主要发现', '分析解释不能超过证据', '查看证据或四组比较'),
  c('result-7b-self', '/research/seed-openevo/study/results/7b-self-analysis/', '/research/seed-openevo/study/results/7b-self-analysis/', 'focus', '理解 7B self 分析的主要发现', '先看到结果对象和主要发现', '分析解释不能超过证据', '查看证据或四组比较'),
  c('result-3b-minimax', '/research/seed-openevo/study/results/3b-minimax-analysis/', '/research/seed-openevo/study/results/3b-minimax-analysis/', 'focus', '理解 3B MiniMax 分析的主要发现', '先看到结果对象和主要发现', '外部分析不能改写原轨迹事实', '查看证据或四组比较'),
  c('result-7b-minimax', '/research/seed-openevo/study/results/7b-minimax-analysis/', '/research/seed-openevo/study/results/7b-minimax-analysis/', 'focus', '理解 7B MiniMax 分析的主要发现', '先看到结果对象和主要发现', '外部分析不能改写原轨迹事实', '查看证据或四组比较'),
  c('result-four-arm', '/research/seed-openevo/study/results/four-arm-analysis/', '/research/seed-openevo/study/results/four-arm-analysis/', 'comparison', '比较 3B/7B × self/MiniMax 四组历史结果，并先确认哪些 final 真正存在', '先看到四组结果矩阵：3B/self、7B/self、7B/MiniMax 有封存 final；3B/MiniMax 明确未运行 final，缺失不能填成 0', '模型规模与 MiniMax 启动处理是不同变量；历史四臂不是纯 teacher causal 2×2；缺失 endpoint 不能补跑旧错误算法来填表', '先读结果矩阵，再看旧 Stage 2 为什么阻断参数更新、六个组间诊断和最终 claim guardrail'),
  c('minimax-teacher', '/research/seed-openevo/study/minimax-teacher/', '/research/seed-openevo/study/minimax-teacher/', 'reference', '理解 MiniMax 在实验中何时参与、做什么', '先认出 MiniMax 是事后分析者而不是在线替模型操作', 'teacher 参与边界不能污染模型自身表现', '返回实验设计或结果'),

  c('capability-home', '/research/seed-openevo/study/capability-exploration/', '/research/seed-openevo/study/capability-exploration/', 'choice', '按参数学习、长期状态、机制诊断或历史档案查找原研究页面', '先认出专题目录与按时间排列的实验目录各自用途，再选择主题', '专题分类不代表科学完成状态；具体测量、未知项与比较边界由原证据页拥有；旧书签保持可用', '选择主题进入原始研究页，或返回实验演进目录', '[data-research-orientation] [data-reader-purpose]', { maxInteractive: 12, maxHeadings: 3, maxTextChars: 1100 }),
  c('capability-first-run', '/research/seed-openevo/study/capability-exploration/first-run/', '/research/seed-openevo/study/capability-exploration/first-run/', 'focus', '几秒内理解 3B 与 7B 第一轮实验发生了什么', '先看到 7B 完成、旧 3B 因接口问题停止', '3B 的接口问题不能被简化成模型能力失败', '看两种模型各自发生了什么', '[data-research-orientation] [data-reader-purpose]'),
  c('capability-gdr', '/research/seed-openevo/study/capability-exploration/gdr-directapply/', '/research/seed-openevo/study/capability-exploration/gdr-directapply/', 'narrative', '理解旧 GDR-v1 怎样先训练一个 SD-LoRA 候选更新，再用固定 16 题决定要不要把它带到下一轮，以及 DirectApply 怎样取消这道训练后筛选', '先看到 44 个候选更新里只有 7 个真正改到了后续模型，并知道这套旧做法不是现在研究的 recurrent Gated Delta', '44→7、固定 16 题检查、DirectApply 对照与两次 final 题集不同的边界必须保留；当前 Gated-Delta 参数更新由独立页面负责', '继续看 DirectApply 的历史结果，或进入当前 Gated-Delta SD-LoRA 参数更新机制'),
  c('capability-gated-delta', '/research/seed-openevo/study/capability-exploration/gated-delta-sd-lora/', '/research/seed-openevo/study/capability-exploration/gated-delta-sd-lora/', 'narrative', '理解 Gated Delta 怎样从 sequence State 的 online regression 推成 residual write，以及这些数学角色怎样映射到 OpenEVO 参数 State', '先看到公式边界：论文公式到 residual 形式是严格代数等价；sequence State 到 OpenEVO parameter State 是逐角色映射，不是 k/v 与 LoRA 张量的逐元素 1:1', '详细推导必须使用真实 LaTeX；论文内部等价与跨领域映射必须分开表述；早期四轮 event-write qualification 属于映射验证证据，不定义后续 rank128 Bounded + β-gating（α 固定为 1）的全部实现；Task Vector、WebShop 分数、固定 16 题检查和 final panel 不能控制在线参数写入', '按数学因果顺序读：linear write → online regression 目标 → State 梯度 → Delta residual → Gated Delta 的 alpha/beta → 等价边界 → OpenEVO 角色映射 → gauge invariance → 早期 factor 映射与四轮资格实验', '.gds-hero__lede', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 900 }),
  { ...c('capability-vanilla-sd-lora', '/research/seed-openevo/study/capability-exploration/vanilla-sd-lora/', '/research/seed-openevo/study/capability-exploration/vanilla-sd-lora/', 'reference', '从旧能力探索地址进入 SD-LoRA 的流程机制图', '直接进入流程理解图中的 Vanilla SD-LoRA 页面', '旧 URL 只做兼容迁移；机制图由流程理解图维护一份', '继续查看 SD-LoRA 为什么存在、何时更新参数以及一轮怎样运行', '.sdlora-intro__lede'), redirectsTo: '/research/seed-openevo/flow/sd-lora/' },
  c('capability-sd-lora-history', '/research/seed-openevo/study/capability-exploration/sd-lora-history/', '/research/seed-openevo/study/capability-exploration/sd-lora-history/', 'choice', '先分清两条并行的 SD-LoRA 加速路线，再选择七个连续问题中的下一页', '先看到 Stable Reduction 与 Bounded Online Recurrence 改的是不同对象；Study 目录里的 SD-LoRA 加速只是这两个分支的中性导航分组', '2× 与约 37× 不是同一个实现的两次测速；目录分组不能替代两个 treatment 的 branch、commit、证据和 claim boundary', '进入 Stable Reduction、Bounded Online Recurrence，或按七个问题继续阅读', '.sdlora-series-hero h1', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 700 }),
  c('capability-sd-lora-equivalence', '/research/seed-openevo/study/capability-exploration/sd-lora-equivalence/', '/research/seed-openevo/study/capability-exploration/sd-lora-equivalence/', 'narrative', '理解 SD-LoRA v2 · Stable Reduction 改了什么、为什么它约快 2×，以及它与 Bounded Online Recurrence 为什么不是同一条线', '先看到 Stable Reduction 的身份和它仍逐个保留历史 component；后面的正文再解释约 2× 与 WebShop 资格，以及 Study 里的 SD-LoRA 加速只是中性目录分组', 'Study 目录里的 SD-LoRA 加速只是导航分组；SD-LoRA v2 这个正式名称只属于本页的 Stable Reduction treatment。16-task 非-final panel 只支持 bounded local qualification，不能升级成全局等价、统计显著更优或 bounded-state 结论', '查看 Stable Reduction 证据，或切到 Bounded Online Recurrence 看固定 rank128 的独立结果', '.sdlora-v2__lede', { maxInteractive: 6, maxHeadings: 1, maxTextChars: 900 }),
  c('capability-sd-lora-history-novelty', '/research/seed-openevo/study/capability-exploration/sd-lora-history-novelty/', '/research/seed-openevo/study/capability-exploration/sd-lora-history-novelty/', 'focus', '判断不断增加的 SD-LoRA 历史是否持续增加同等数量的新有效信息', '先看到要比较的对象是 component count、有效维度、更新新颖度和平台期，而不是预设“历史一定冗余”', '平台期与参数几何的关系在因果实验前只能是观察或关联', '完成纵向证据后再决定是否进入压缩实验'),
  c('capability-sd-lora-present-function', '/research/seed-openevo/study/capability-exploration/sd-lora-present-function/', '/research/seed-openevo/study/capability-exploration/sd-lora-present-function/', 'comparison', '判断较小的历史表示是否能保留当前模型行为', '先区分参数重建与实际函数保持，再比较完整历史和压缩状态', '参数误差小不能替代行为测试；只有预先定义的函数比较才能支持当前保持结论', '只有当前函数保持的候选才进入未来学习实验'),
  c('capability-sd-lora-future-learning', '/research/seed-openevo/study/capability-exploration/sd-lora-future-learning/', '/research/seed-openevo/study/capability-exploration/sd-lora-future-learning/', 'comparison', '检验两个当前行为相近的状态是否仍会以相近方式继续学习', '先看到完整历史与压缩状态将接受同一未来经验这一因果对照', '当前函数保持不等于未来学习保持；后续经验、顺序、seed 和 optimizer 必须匹配', '根据未来学习分叉或保持的证据决定 bounded state 必须保存什么'),
  c('capability-sd-lora-bounded-state', '/research/seed-openevo/study/capability-exploration/sd-lora-bounded-state/', '/research/seed-openevo/study/capability-exploration/sd-lora-bounded-state/', 'focus', '理解 Bounded Online Recurrence 是否真的能让 SD-LoRA 连续学习时保持固定大小历史状态', '先看到 R150–R159 连续更新保持 rank128、九轮 hard gate 全 PASS，并且同轮 Vanilla trainer 对比平均约 37×', '这只支持封存 R150–R159 历史窗口中的 bounded recurrence；它不是 SD-LoRA v2，也不证明逐 bit Vanilla 等价、protected-final 效果或所有 continual learning 都 O(1)', '查看四个行为 gate 与证据，再按需回到 Stable Reduction 对照', '.bounded__lede', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 900 }),
  c('capability-sd-lora-bounded-acceleration', '/research/seed-openevo/study/capability-exploration/sd-lora-bounded-acceleration/', '/research/seed-openevo/study/capability-exploration/sd-lora-bounded-acceleration/', 'narrative', '理解我们为什么停止继续优化 Bounded 的 SVD / compression，并把下一问转向训练与 optimizer recurrence', '先看到 Bounded 的主要时间已经在真实训练：steady-state 1.7B 训练 4.26 秒、compression 0.49 秒；四卡 compression 虽然可以逐 tensor exact，但当前没有变快', '这些都是 GPU0–3 engineering smoke，formal B2/B3 仍未关闭；顺序反例只排除朴素重排/独立 chunk，不证明所有 full-state exact transfer 都不存在', '沿证据判断 B、Muon/SVD 与 naive A 分别为什么被降级，再进入 exact full-state transfer 的 A0/A1 问题', '.ba-accel__lede', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 880 }),
  c('capability-bounded-effective-state-gdr', '/research/seed-openevo/study/capability-exploration/bounded-effective-state-gdr/', '/research/seed-openevo/study/capability-exploration/bounded-effective-state-gdr/', 'narrative', '理解三条已完成 Qwen3-1.7B OpenEVO 参数演变路线、原 160 轮 matched/final 结论，以及同一 β 组继续到 R200 后对“160 轮是否已经饱和”这个问题新增了什么证据', '第一屏继续先建立三组已完成路线和原始 160 轮同题 Final；随后单独进入 R160–R199 extension，看到 R140–159 → R160–179 → R180–199 的训练 Task Score 窗口均值约 54.28 → 59.51 → 60.39，同时 final panel access=0', '固定 128 题 Final 与变化任务训练轨迹必须分开；R200 extension 没有 final-panel access 或 external teacher；training loss、β、State norm/spectrum、phase update direction、路径长度与 action-family entropy 只能做只读诊断，不能单独升级成因果机制或 post-hoc stopping rule；rank95≈7/8 不证明 rank8 能力保持；动态 α+β 仍未运行', '按研究链阅读：原正式 matched/final → R160–R199 延长与 stopping-rule 边界 → loss → State norm/rank95 → phase-conditioned 净 State 位移与 cosine → 输出长度/episode steps → action-family entropy → synthesis → 下一步用 prospective validation 比较 120/160/200，并继续容量 sweep / 简单 β baseline；旧 160 轮 W&B 与新 R200 evidence 紧跟对应 claim', '[data-gdr-first-result]', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 2100 }),
  c('capability-stage1-learning-objectives', '/research/seed-openevo/study/capability-exploration/stage1-learning-objectives/', '/research/seed-openevo/study/capability-exploration/stage1-learning-objectives/', 'comparison', '理解进入 Stage2 之前的一套起始参数到底该怎样学，并把 Stage1 bootstrap 与 Stage2 SD-LoRA 持续参数演变明确拆开', '先看到直接边界：当前 Stage1 正式实现是 OPSD，一轮 SFT 是独立 objective ablation；Stage2 才使用 SD-LoRA 持续参数更新；当前 32 题 development 对照还没有整体赢家', '只使用固定 development panel 做方法选择，final panel 保持锁定；SFT 3-epoch 与 SEED-style hindsight-skill 未封存前不能提前写成胜负；Stage1 objective 结论不能直接替代 Stage2 长期参数演变结论', '先读 OPSD vs SFT 1-pass，再看 SFT validation 曲线；等待 3-epoch 与 hindsight-skill 两条臂封存后，再决定新的 Stage2 起点', '.reader-purpose', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 760 }),
  c('capability-q17-directapply-analysis', '/research/seed-openevo/study/capability-exploration/q17-directapply-analysis/', '/research/seed-openevo/study/capability-exploration/q17-directapply-analysis/', 'narrative', '在一页里先确认 DirectApply 160 轮最终到了哪里，再用训练、载体、延迟和 D1 诊断解释这条轨迹', '先看到实验身份和唯一冻结 Final：60.72 / 100、50/128 exact success；随后才进入训练轨迹、可靠性、载体、SD-LoRA latency、参数几何和行为保持', 'R159=72.90 只是训练轮分数；R127→R128 只能支持局部能力重新分配而非全局遗忘；latency scaling 是机制诊断而非能力缺陷；Text Memory NOOP 是运行语义修复而非新算法成功；D1 不修改 final state；历史 GDR 37.60 使用不同 final panel，不能直接当方法差', '按 Final → 训练/loss → 行为诊断 → 载体/延迟 → D1 geometry → function preservation → synthesis 阅读，再按需展开原始证据', '.q17-analysis__hero', { maxInteractive: 3, maxHeadings: 1, maxTextChars: 1050 }),
  c('capability-q17-frontier', '/research/seed-openevo/study/capability-exploration/q17-directapply-frontier/', '/research/seed-openevo/study/capability-exploration/q17-directapply-frontier/', 'focus', '看懂进入第 127 轮和第 128 轮的两个模型状态在同一组 32 道题上到底差多少', '先看到不同题训练轮从 76.1 掉到 48.9，而同题重测只有 63.58 → 59.41、完整做对 10 → 8，并明确这是局部诊断', '32 题来自训练/开发范围且与最终锁定 128 题不重合；95% 范围包含无差别；DirectApply 后来完成 160 轮和独立 final，本页不能外推整条轨迹或 final', '查看同题证据；需要时再展开历史排查计划，最终状态交给 DirectApply 完整曲线 / final 页面', '[data-q17-advisor-diagnostics] .lede', { maxInteractive: 4, maxHeadings: 1, maxTextChars: 900 }),
  c('capability-sd-lora-scaling', '/research/seed-openevo/study/capability-exploration/sd-lora-scaling/', '/research/seed-openevo/study/capability-exploration/sd-lora-scaling/', 'narrative', '理解为什么 SD-LoRA 随历史 component 累积而越来越慢', '先看到同一 94-step workload 下，历史 component 从 1 增到 148 时更新时间从 44.05 秒增到 969.17 秒，增长主要来自 forward/backward', '这是当前 Vanilla SD-LoRA 实现的计算扩展性证据；不证明哪种替代算法最好，也不能单独证明持续学习遗忘', '先看 Vanilla SD-LoRA 一轮机制，再回到 DirectApply 完整分析或继续研究怎样在保持科学语义时降低这项计算成本', '[data-sd-lora-scaling] .scaling-hero__result', { maxInteractive: 5, maxHeadings: 1, maxTextChars: 760 }),

  c('capability-stage1-previous', '/research/seed-openevo/study/capability-exploration/stage1-previous/', '/research/seed-openevo/study/capability-exploration/stage1-previous/', 'reference', '理解旧 Stage 1 的历史设置和证据', '先知道这是旧实验记录以及与当前设计的区别', '历史记录不能当当前合同', '返回当前实验或查看历史证据'),
  c('capability-stage1-evolution', '/research/seed-openevo/study/capability-exploration/stage1-evolution/', '/research/seed-openevo/study/capability-exploration/stage1-evolution/', 'narrative', '理解 Stage 1 为什么发生设计变化', '先看到现实问题与对应修订', '工程便利不能偷偷改变科学语义', '进入后继实验'),
  c('capability-stage2-window', '/research/seed-openevo/study/capability-exploration/stage2-256-window/', '/research/seed-openevo/study/capability-exploration/stage2-256-window/', 'focus', '理解旧 Stage 2 为什么没有触发参数更新', '先看到成功轨迹存在但门槛未满足', '未更新参数不等于模型完全没有成功', '查看门槛证据或后继设计'),
  c('capability-stage2-ceiling', '/research/seed-openevo/study/capability-exploration/stage2-ceiling/', '/research/seed-openevo/study/capability-exploration/stage2-ceiling/', 'focus', '理解 7B Ceiling 实验的主要结果', '先看到最终测试结果与持续参数更新事实', 'SEED 数字只是参考而非本地配对对照', '查看完整证据和参数分析'),
  c('capability-stage2-analysis', '/research/seed-openevo/study/capability-exploration/stage2-7b-analysis/', '/research/seed-openevo/study/capability-exploration/stage2-7b-analysis/', 'focus', '理解 7B 为什么从零次更新走到真实参数学习，以及这些参数证据能不能说明新任务能力提高', '先看到直接答案：修订规则后真实参数更新发生；但参数变化和训练任务多样性都不能替代独立的新任务效果证据', '旧 Stage 2 的 0 次更新是程序门槛事实；Ceiling-1.0 的参数更新证明训练发生，不证明可靠迁移；更早 7B 对照属于独立历史实验', '先看直接答案，再看学习规则、Task Vector/容量诊断、训练任务多样性和原始证据'),
  c('capability-successor', '/research/seed-openevo/study/capability-exploration/openevo-2-0/', '/research/seed-openevo/study/capability-exploration/openevo-2-0/', 'focus', '快速判断 3B 与 1.7B 后继实验目前得到什么结果', '先看到 1.7B 已完成而 3B 尚无同口径最终结果', '共同规则与不同起点都要保留', '查看实验报告', '[data-research-orientation] [data-reader-purpose]'),
  c('capability-successor-exploration', '/research/seed-openevo/study/capability-exploration/openevo-2-0/exploration/', '/research/seed-openevo/study/capability-exploration/openevo-2-0/exploration/', 'narrative', '理解购物接口怎样经过排查和修订', '先看到失败现象与排查对象', '诊断历史不能被改写成事后必然路线', '按时间顺序继续阅读'),
  c('capability-successor-harness', '/research/seed-openevo/study/capability-exploration/openevo-2-0/harness-2-0/', '/research/seed-openevo/study/capability-exploration/openevo-2-0/harness-2-0/', 'reference', '理解共享购物接口怎样保证比较语义', '先看到接口允许什么、禁止教什么', '接口修复不能成为任务策略提示', '返回后继实验或查看诊断'),
  c('capability-successor-report', '/research/seed-openevo/study/capability-exploration/openevo-2-0/report/', '/research/seed-openevo/study/capability-exploration/openevo-2-0/report/', 'focus', '快速抓住 3B 与 1.7B 实验报告的结果与边界', '先看到 37.60、1/128、3B 未同口径收口以及 SEED 参考边界', 'SEED 是外部参考，不是本地配对对照', '查看实验方法', '[data-research-orientation] [data-reader-purpose]'),
  c('capability-mechanism', '/research/seed-openevo/study/capability-exploration/mechanism-1-0/', '/research/seed-openevo/study/capability-exploration/mechanism-1-0/', 'narrative', '理解参数机制实验怎样从同题观察进入因果检验并明确开始、比较和停止', '先看到同题诊断提示任务能力重新分配，再进入参数因果实验生命周期', '上游同题观察不是 M1-A/B 因果结果；开始/停止/授权边界本身仍是科学内容', '进入一次购物任务或具体机制实验'),
  c('capability-text-memory', '/research/seed-openevo/study/capability-exploration/text-memory/', '/research/seed-openevo/study/capability-exploration/text-memory/', 'narrative', '理解 Text Memory 怎样整理购物经验、哪里失败以及如何独立验证下一代设计', '先知道短笔记的作用，并区分这份正式实验快照的失败记录与下一代待验证方案', 'R104 与 R122 的失败原因形态不同；保留旧笔记不等于更新成功；软件测试不等于模型 shadow 或 WebShop 收益', '比较历史案例，再查看下一代待验证方案和对应证据', '.tm-hero'),
  c('capability-archive', '/research/seed-openevo/study/capability-exploration/archive/', '/research/seed-openevo/study/capability-exploration/archive/', 'reference', '查找历史实验记录和证据身份', '先知道这是档案而不是当前运行状态', '历史 receipt 与当前 authority 分开', '打开对应历史实验记录'),
] as const satisfies readonly SiteReaderContract[];

const normalize = (pathname: string) => {
  const path = (pathname.split(/[?#]/, 1)[0] || '/').replace(/^\/en(?=\/|$)/, '') || '/';
  return path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}/`;
};

function sourceRouteMatches(sourceRoute: string, pathname: string): boolean {
  const pattern = sourceRoute
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\\\[[^/]+\\\]/g, '[^/]+');
  return new RegExp(`^${pattern}$`).test(pathname);
}

export function readerContractForRoute(pathname: string): SiteReaderContract | undefined {
  const route = normalize(pathname);
  const exact = SITE_READER_CONTRACTS.find((contract) => !contract.sourceRoute.includes('[') && contract.sourceRoute === route);
  if (exact) return exact;
  return SITE_READER_CONTRACTS.find((contract) => contract.sourceRoute.includes('[') && sourceRouteMatches(contract.sourceRoute, route));
}

export function normalizeReaderRoute(pathname: string): string {
  return normalize(pathname);
}
