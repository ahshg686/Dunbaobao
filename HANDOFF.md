# 墩宝宝开发交接

本仓库维护初中学习网站的公开前端。入口是 index.html，首页与验证码表单在 app.js，样式在 style.css，练习在 practice.js。普通练习和本地备份不依赖登录。

## 接手步骤

1. 从 main 创建工作分支。阅读 README.md，使用 Node.js 22 或更高版本。只改公开前端时可直接打开 index.html 预览。
2. 运行 node check.cjs、node practice.test.cjs 和 node auth.test.cjs。验证手机宽度与桌面端。不要把学生数据提交到仓库。
3. 提交 PR 供维护者审核。提交后用 node release.cjs 检查 HEAD 的发布包。main 的发布工作流会更新 site-release。
4. 官网另有 Cloudflare Worker 和 Durable Objects。此仓库不包含服务器代码、真实账号、商业模板、教材站或供应商密钥。自行部署静态页只使用本地学习功能。

## 登录接口

仅 dunbaobao.com 主站使用同源 JSON POST 和 HttpOnly 会话。打开学生账号面板后调用 /api/auth，action 为 status，返回 channels、linked 和 canBind。

- send 传 channel（sms 或 email）、target、purpose（login 或 bind）和 consent 为 true，返回 nonce。
- verify 在相同参数上增加 nonce 和六位字符串 code。首次登录创建账号。已登录时使用 bind 可添加另一种方式。不得根据联系方式自动合并两个账号。
- /api/study-info 查看版本，/api/study-save 和 /api/study-read 要带 device 和 revision。登录不自动覆盖本机学习记录。
- /api/logout 退出本机，/api/delete 注销账号。只在隔离环境使用虚构数据测试注销。

## 前端登录层

app.js 末尾导出 setupAuth、authCheck、authRequest、studyBody，供测试直接调用。setupAuth 接受 hooks，可注入模拟接口、假定时器、在线状态与确认框；没有注入时使用 fetch 和页面默认行为。authRequest 把断网、超时和服务端错误统一转成中文提示。

authCheck 只在提交验证码时才校验 nonce、有效期和六位数字，只获取验证码时跳过这三项。改动这里请同时运行 node auth.test.cjs，否则容易出现「没获取验证码就必然被拦截」的回归。

## 数学题库

catalog.js 的 mathBank 每题六个字段：章索引、知识点、题干、四个选项、正确项、分步解析。mathCard 让每天三题分属三个不同章节，选项顺序按日期平移；mathUnits 为北师大版七上、七下共十二章，mathBank 125 题，每章 8 题以上。加题后运行 node practice.test.cjs，会校验题目完整性、四个选项互不相同、十二章均有覆盖，以及 365 天抽题不重复出错。旧版两选项的数学记录通过 mathBankFrom 跳过，不参与错题复习。

## 英语词表

catalog.js 的 juniorExamples 是按人教版（2024）七上 10 个单元、七下 8 个、八上 8 个、八下 8 个、九上 8 个、九下 5 个单元顺序排列的扁平词表，共 1176 个单词，格式为 `单词 中文|单词 中文`，只收单词不收短语，因为练习页按空格切分词条。juniorUnits 与词表一一对应，每项是 `[单元英文名, 词数, 七上/七下/八上/八下/九上/九下]`，practice.js 的 unitLookup 靠累加词数反查单词所属单元并拼出「人教版七下 · Unit 8 Once upon a Time」这样的标签。打卡页的单元下拉用下标选中某个 juniorUnits 项，只练该单元的词，进度存到 `初中.<下标>` 这条独立记录，不跟整册 `初中` 混。

改词表时必须同步三处：juniorUnits 的词数之和等于词总数、practice.html 里写的词数、README 的词数说明。node practice.test.cjs 会校验唯一性、无空格、单元词数合计、指定词的单元归属、七下八单元的存在，以及页面文案词数与实际词数一致。

dailyDeck 的英语干扰项会跳过释义相同的词，避免两个选项文字一样。旧版「初中 27 词」的记录仍按原单词存在浏览器本地，不影响现有进度。

## 家长周报

app.js 的 parentWeek() 返回一组纯文本行，renderGrowth() 写进 #parentText 并绑定 #copyParent 与 #printParent。数据全部来自已有记录：weekReport 算天数、探索、作答与环比，subjectReport 算三科首次作答正确率并与上周同期比较，dbb.open.v1.初中 的 history 算已学、五遍复习与到期，dbb.textbook.weekly 取教材背词，skillNote 生成一条具体练法。

加内容时守住两条：只读本机数据，不新增打卡、积分、排行；正文不出现联系方式、账号和逐题明细。check.cjs 有一段 parentWeek 的冒烟断言（至少五行、第一行以「学习周报」结尾、第二行是每日足迹、含人教版七上单词行、末行是下周计划），改文案时同步改它。

## 发布包上限

release.cjs 断言发布包小于 800000 字符且小于 1000000 字节，并在打印发布包时把字符数、字节数、压缩省下的字符与页面数写到 stderr。加题库或知识页面前先本地测量：

    node release.test.cjs

发布时由 compact.cjs 压掉排版空白：JS 去掉整行注释、行首缩进、行尾空格与空行，CSS 去注释并收紧空白，HTML 把逐行缩进拼成一行。字符串、模板字符串和注释里的字符一律不碰，源码在仓库里保持原样可读。release.test.cjs 是这条规则的守门测试：去掉整行注释与全部空白后必须与源文件逐字一致，HTML 的标签序列、属性值和可见文字必须与源文件相同，catalog.js 压缩后取到的 lessons 与 tools 必须完全等价。

上限从 500000 字符 / 650000 字节抬到 800000 字符 / 1000000 字节，依据是 Worker 把整包读成字符串再 JSON.parse 的用法：1 MB 以内的解析开销可以忽略，而这个数字仍留有报警意义，避免一次误提交把包撑到几十 MB。加的九上六章内容只让包体涨了几十字节，说明真正的大头是知识页与 app.js，不是题库。再往后要大幅加内容时，用 node release.cjs --split dist 把 pages 拆成独立静态资源（split.cjs 负责落盘与命名，split.test.cjs 守门），Worker 侧照 docs/worker-contract.md 第 6 节接上即可，不要压缩学生能看到的内容。

## 已完成

- 双验证码表单的无障碍与弱网测试见 auth.test.cjs：两个通道都未开放、只有一个可用、未勾选监护人授权、手机号格式错误、验证码过期、重复点击、断网与超时、绑定第二通道、换设备读取同一份存档。测试使用模拟接口和假定时器，不发送真实短信或邮件，并断言登录模块不写 localStorage。CI 已加入 node auth.test.cjs。
- 数学题库改为北师大版七上六章、七下六章、八上七章、八下六章、九上六章、九下三章共三十四章题库，共 318 道四选项题，练习页支持四选项作答、分步解析和知识点复习。八上按 2025 秋新教材编排：勾股定理、实数、位置与坐标、一次函数、二元一次方程组、数据的分析、证明。九上按 2026 秋新教材六章编排：特殊平行四边形、一元二次方程、图形的相似、投影与视图、二次函数、概率的进一步认识（新教材把二次函数从九下移到九上、反比例函数后移，旧目录里的「概率的进一步认识」从第三章挪到第六章）。九下只剩三章：直角三角形的边角关系、反比例函数、圆。
- 英语初中词表换成人教版（2024）七上 10 个单元、七下 8 个、八上 8 个、八下 8 个、九上 8 个单元共 1013 个单词，打卡页显示所属学段与单元；旧 27 个原创示例词退场，高中 24 词保留为示例。九上八个单元按 2026 秋新教材编排：The Changing World / Inspiring People / Smart Learning / Our Memory / Power of Ideas / Beyond Earth / Feel the Rhythm / More than a Game，词条取自各单元词表，只收单词、不收短语与人名地名，跨单元去重后 342 个。
- 八下已补完：北师大版数学六章（三角形的证明、不等式与不等式组、图形的平移与旋转、因式分解、分式与分式方程、平行四边形）48 题，人教版八下 8 个单元 192 词。
- 九上已补完：北师大版数学六章 48 题、人教版九上 8 个单元 342 词。
- 九下已补完：北师大版数学三章 24 题（直角三角形的边角关系、反比例函数、圆，新教材把二次函数上移后九下只剩三章），人教版九下五个单元（Let's Celebrate! / A Look into the Past / A Taste of Art / Reduce, Reuse, Recycle / Open to New Beginnings）163 词。至此初中六册词表 47 个单元 1176 词齐全，词条按各单元词表与词性转换清单整理，跨册去重，带连字符的词（world-famous 等）换成同义单词以适配按空格切分的约定。
- 英语打卡支持按单元练：右上角下拉列出六册 47 个单元，选中后只从该单元取词，进度写到 `dbb.open.v1.初中.<下标>`，与整册进度互不影响；切换学段时下拉收起。practice.ui.test.cjs 覆盖选单元、限词、独立存档三段。
- 家长周报细化到单元与中考词：`englishDecks()` 把 `dbb.open.v1.初中*` 的各条记录（整册、`.序号` 单单元、`#zk` 中考档）读出，`wordMerge()` 同一个词只取最高通过次数与最早到期日，`unitProgress()` 按 `juniorUnits` 给出每单元的已学/掌握/到期。周报因此能写「已学 N 个、掌握 M 个」、在练单元前三名、到期最多的单元、中考词已练与掌握数。check.cjs 用假存储校验合并去重、单元行、中考词行与不含 undefined/NaN。
- 生词本按单元回看：练习页生词本先按 `juniorUnits` 的单元顺序排，再按到期日排，同一单元前插入一条 `.unitHead` 分组标题（样式在 style.css），标题行同时显示生词数与涉及单元数。practice.ui.test.cjs 连点四次「不认识」后校验分组标题、单元数与词条。
- 注意：`englishDecks()` 不假定 `localStorage` 存在（Node 里没有），调用方也可显式传 storage，便于测试。
- 音标与词频标注：`wordmeta.js` 由 `node tools/wordmeta.cjs <path-to-ecdict.csv>` 生成，数据来自 ECDICT（MIT），只保留 catalog.js 词表用到的词，格式 `{"word":["音标",柯林斯星级0-5,中考标记0/1]}`，当前 1176 词里 1164 词有音标、560 词标为中考词、唯一未收录的是 ginkgo。打卡页显示音标与「中考高频 / 柯林斯 N★」，勾选「只练中考高频词」后只排中考词，进度另存到 `… #zk`。发布清单已从六个文件扩到七个（release.cjs、release.test.cjs、split.test.cjs 同步），practice.test.cjs 校验词条覆盖、音标字符、星级范围与中考词数量。改词表后必须重跑生成脚本，否则 practice.test.cjs 会报覆盖不全。
- 发布限制与排查步骤见 docs/deploy-checklist.md。分发端已支持七个文件。
- 抽题覆盖修正：mathCard 的章内取题从「base+slot*4」改成「base*3+slot」，34 章、每章 8〜18 题时一年 365 天里每一题都会出现；原来 34 章下有一题整年抽不到，practice.test.cjs 的全年覆盖断言抓到后改了公式。
- 章节专练：练习页「三科练习」里可选北师大版三十四章中的任意一章，抽 8 题成一组，题目与选项都取自 mathBank，按 seed 重排选项，不计入三科首次正确率。practice.js 的 unitDeck(unit,seed,bank,units) 是纯函数，practice.test.cjs 逐章断言「只出本章题、选项重排后答案跟着走、同 seed 结果固定、不同 seed 换题」。答完一组会列出错题与解析，可只重做错题；作答支持 1–4 / A–D 与回车进入下一题。practice.ui.test.cjs 用最小 DOM 桩把「渲染 → 选项带标号 → 键盘作答 → 下一步 → 结算 → 错题重做」整条链路跑一遍，CI verify 已加入。
- 学习记录导出与导入：我的成长里可把本机 dbb.* 记录导出成 JSON 文件、换设备再导入，只处理本站键、坏文件直接拒绝，不走服务器。backupData(storage) 与 restoreData(text, storage) 是纯函数，check.cjs 覆盖导出范围、写回、坏 JSON、版本不符与非法键。
- 家长周报：我的成长里新增可复制、可打印的纯文本周报，含每日足迹、作答环比、三科正确率与百分点变化、单词进度、一条薄弱练法和下周计划；不新增游戏化机制。

## 下一项任务

1. 官网 Worker 侧接入短信与邮箱发信（阿里云短信、Resend），签名、模板和密钥只放环境变量，不进仓库。接口的请求体、响应字段、错误码与限流要求已经写进 docs/worker-contract.md，照它实现即可，前端不用改。前端只依据 status 返回的 channels 显示可用方式；未开通时保持提示，不要伪造发送成功。
2. 发布包已加排版空白压缩，当前 493382 字符 / 652849 字节，余量约 30 万字符。要再大幅扩内容时，优先继续加题目与词表，接近上限再把 pages.cjs 生成的知识页拆成独立静态资源，这需要官网 Worker 一起改。
3. 七上、七下、八上、八下、九上五册数学已补齐，九年级上册词表随后补；发布包上限抬到 800000 字符 / 1000000 字节后不再卡内容。拆包的仓库侧已做完：node release.cjs --split dist 会把 120 个知识页写成独立文件（合计约 231000 字节），bundle.json 降到约 315000 字符；等 Worker 按 docs/worker-contract.md 第 6 节读取 pages.json，就能继续加大体量内容。
4. 家长周报接云端存档后，可加家长端查看入口；不要做排名、积分和抽卡。

## 今日学习范围

首页按六册保存英语单元和数学章节上限。人教版英语与北师大版数学分别从本册开头练至所选位置。科学通用。dbb.plan.book 是当前册，dbb.plan.册号 存该册选择。首次作答时记录 dbb.daily.scopes，导出及云端存档中对应 scopes。没有范围的旧记录继续使用原抽题算法。不同范围的同日答案不自动合并。更新词表或章节排序前须考虑旧题重建与范围迁移。

## 动态复习与数学加练

practice.js 的 reviewQuota 与独立教材站 plan.js 使用相同阈值。计算到期生词和逾期熟词，优先处理生词，当日任务不重排。阈值为产品规则，可根据学习反馈调整。mathFollowup 用知识点和章节匹配变式题，只有相同知识点才显示「同一知识点再试一题」，否则标明「同章加练」。额外答题不更改首次作答或订正计划。

## 自主学习与同步

practice.js 中 studyCoach 处理 #listen、#exam、#report、#insights。catalog.js 中 learningSummary 聚合三科练习和新增答题记录，validSession 校验记录。dbb.sessions 是按随机标识合并的记录字典，答案只包含题号与正误，不存原始听写输入。请保持 mathBank 和 juniorExamples 既有索引稳定。备份中 sessions 可缺省，合并时同一标识优先保留本机。手机号与邮箱仍需站主开通服务后才能真实投递。

## 每日专项

catalog.js 中的 verseBank、grammarSets、calcLabels、courseLabs 顺序用于存档，请保持既有编号。题号是专题序号乘 16 加题内序号。validSession 按模式核对答案数量与编号。practice.js 中 routePlan 处理练习，twentyPlan 同时供首页和练习页调用。pages.cjs 生成诗词与语法分享页并链接到 #verse-N、#grammar-N。发布前运行六组检查，核对站点地图与 Worker 的 /open/learn/ 路由。
