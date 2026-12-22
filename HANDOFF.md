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

catalog.js 的 mathBank 每题六个字段：章索引、知识点、题干、四个选项、正确项、分步解析。mathCard 让每天三题分属三个不同章节，选项顺序按日期平移；mathUnits 为北师大版七年级上册六章。加题后运行 node practice.test.cjs，会校验题目完整性、四个选项互不相同、六章均有覆盖，以及 365 天抽题不重复出错。旧版两选项的数学记录通过 mathBankFrom 跳过，不参与错题复习。

## 发布包上限

release.cjs 断言发布包小于 500000 字符且小于 650000 字节。加题库或知识页面前先本地测量：

    node -e "const fs=require('fs');const files={};for(const n of ['index.html','practice.html','style.css','app.js','practice.js','catalog.js'])files[n]=fs.readFileSync(n,'utf8');const r=JSON.stringify({sha:'local',files,pages:require('./pages.cjs')(files['catalog.js'])});console.log(r.length,Buffer.byteLength(r))"

当前余量约 6500 字符。继续扩充内容时，优先把 pages 拆成独立资源，不要压缩学生能看到的内容。

## 已完成

- 双验证码表单的无障碍与弱网测试见 auth.test.cjs：两个通道都未开放、只有一个可用、未勾选监护人授权、手机号格式错误、验证码过期、重复点击、断网与超时、绑定第二通道、换设备读取同一份存档。测试使用模拟接口和假定时器，不发送真实短信或邮件，并断言登录模块不写 localStorage。CI 已加入 node auth.test.cjs。
- 数学题库改为北师大版七年级上册分章题库，共 77 道四选项题，练习页支持四选项作答、分步解析和知识点复习。

## 下一项任务

1. 官网 Worker 侧接入短信与邮箱发信（阿里云短信、Resend），签名、模板和密钥只放环境变量，不进仓库。前端只依据 status 返回的 channels 显示可用方式；未开通时保持提示，不要伪造发送成功。
2. 补七年级下册数学题库，沿用 mathBank 的六字段格式并扩展 mathUnits。加题前先按上面的命令测量发布包体积。
3. 英语词表对齐人教版 2024 新教材七上七个正式单元，替换 practice.js 里的原创示例词，保留现有 15 词日计划和到期复习规则。
4. 家长周报只做汇总，不加新的积分、排行、抽卡等游戏化机制。
