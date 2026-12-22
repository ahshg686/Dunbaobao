# 墩宝宝开发交接

本仓库维护初中学习网站的公开前端。入口是 index.html，首页与验证码表单在 app.js，样式在 style.css，练习在 practice.js。普通练习和本地备份不依赖登录。

## 接手步骤

1. 从 main 创建工作分支。阅读 README.md，使用 Node.js 22 或更高版本。只改公开前端时可直接打开 index.html 预览。
2. 运行 node check.cjs 和 node practice.test.cjs。验证手机宽度与桌面端。不要把学生数据提交到仓库。
3. 提交 PR 供维护者审核。提交后用 node release.cjs 检查 HEAD 的发布包。main 的发布工作流会更新 site-release。
4. 官网另有 Cloudflare Worker 和 Durable Objects。此仓库不包含服务器代码、真实账号、商业模板、教材站或供应商密钥。自行部署静态页只使用本地学习功能。

## 登录接口

仅 dunbaobao.com 主站使用同源 JSON POST 和 HttpOnly 会话。打开学生账号面板后调用 /api/auth，action 为 status，返回 channels、linked 和 canBind。

- send 传 channel（sms 或 email）、target、purpose（login 或 bind）和 consent 为 true，返回 nonce。
- verify 在相同参数上增加 nonce 和六位字符串 code。首次登录创建账号。已登录时使用 bind 可添加另一种方式。不得根据联系方式自动合并两个账号。
- /api/study-info 查看版本，/api/study-save 和 /api/study-read 要带 device 和 revision。登录不自动覆盖本机学习记录。
- /api/logout 退出本机，/api/delete 注销账号。只在隔离环境使用虚构数据测试注销。

## 下一项任务

为双验证码表单补充无障碍与弱网测试，覆盖两个通道都未开放、只有一个可用、验证码过期、重复点击、断网重试、换设备读取同一份存档。使用模拟接口。不要在浏览器存储或日志记录手机号、邮箱和验证码。
