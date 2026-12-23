# 官网接口约定

这份文档只描述**前端已经按它调用的接口**。仓库不含服务器代码（见 HANDOFF「仓库边界」），官网那一侧由 Cloudflare Worker 实现；照着这份约定补齐 Worker，前端的登录、云端存档、家长周报就能直接工作，不需要再改前端。

## 1. 通用规则

- 全部为同源 `POST`，请求头 `Content-Type: application/json`，`credentials: same-origin`（会话用 HttpOnly Cookie，前端不接触 token）。
- 超时：`/api/auth`、`/api/logout`、`/api/delete` 为 15 秒；`/api/study-*` 为 20 秒。
- 错误统一返回 `{ "error": "一句中文提示" }`，配合非 2xx 状态码。前端会把 `error` 原样显示给用户，所以文案要能直接读，不要写错误码。
- 响应里禁止出现：验证码、完整手机号、邮箱明文、密钥、其他学生的任何标识。会话身份只放在 Cookie 里。
- 所有接口都要限流（按 IP + 目标手机号/邮箱），并记录失败次数；短信按条计费，重复请求必须命中缓存或直接拒绝。

## 2. 验证码登录 `/api/auth`

请求体统一带 `action` 字段。

### 2.1 查询状态

```json
{ "action": "status" }
```

响应：

```json
{ "channels": ["sms", "email"], "linked": ["sms"], "canBind": true }
```

- `channels`：服务端**真正能发信**的通道。前端只把这里出现的通道显示成可点按钮，其余显示「待开通」并禁用。没有配置阿里云短信或邮件服务时返回空数组，前端提示「验证码登录筹备中」，不伪造发送成功。
- `linked`：当前会话已绑定的通道。
- `canBind`：已登录时能否继续绑定另一通道。

### 2.2 发送验证码

```json
{ "action": "send", "channel": "sms", "target": "13800000000", "consent": true, "purpose": "login" }
```

- `channel`：`sms` | `email`。
- `target`：11 位中国大陆手机号，或邮箱地址。
- `consent`：监护人授权，必须为 `true` 才发信。
- `purpose`：`login`（首次或换设备登录） | `bind`（已登录时绑定另一通道）。

响应：

```json
{ "nonce": "一次性随机串", "expires": 300 }
```

`nonce` 用来把「这次申请」和「后面的校验」绑在一起，前端会原样带回；有效期 300 秒。同一个 `target` 60 秒内重复申请应返回 `{"error":"请稍后再试"}`，不要真发第二条。

### 2.3 校验并登录

```json
{ "action": "verify", "channel": "sms", "target": "13800000000", "consent": true, "purpose": "login", "nonce": "...", "code": "123456" }
```

成功时 `Set-Cookie`（HttpOnly、Secure、SameSite=Lax）并返回：

```json
{ "ok": true }
```

失败返回 `{"error":"验证码不正确或已过期"}`。同一 `nonce` 只允许成功一次，重复提交必须拒绝。

### 2.4 退出与注销

- `POST /api/logout`，请求体 `{"action":""}`，清除会话 Cookie。
- `POST /api/delete`，请求体 `{"action":""}`，删除该账号的绑定与**全部云端学习存档**，随后清 Cookie。前端会先弹二次确认。

## 3. 云端学习存档 `/api/study-<action>`

请求体由前端的 `studyBody(auth, extra)` 生成：

```json
{ "device": "设备标识", "revision": 7 }
```

- `device`：本机生成的不透明标识，用于「这台设备自动保存」的判定，不含任何个人信息。
- `revision`：上次拿到的存档版本号，用于乐观并发控制，防止两台设备互相覆盖。

四个 action：

| 接口 | 额外字段 | 响应 |
| --- | --- | --- |
| `/api/study-info` | 无 | `{ "role", "device", "revision", "saved" }` |
| `/api/study-save` | `data`、`consent: true` | 同上，`revision` 递增、`saved` 为新的保存时间戳 |
| `/api/study-read` | 无 | `{ "role", "revision", "saved", "data" }` |
| `/api/study-remove` | 无 | 同 `study-info`，`revision` 归零 |

约定：

- `role`：`guest`（未登录） | `student` | `owner`。未登录时除 `study-info` 之外的调用都应返回 `{"error":"请先登录"}`。
- `data` 是前端的存档对象（英语册次、三科每日答案、错题复习、星星、实验、教材背词），服务端**只当不透明 JSON 存**，不要解析或改写字段；单次请求体上限 730000 字节，前端已提前拦截超限。
- `revision` 必须单调递增；`study-save` 带旧 `revision` 时若服务端已更新，返回 `{"error":"存档已被其他设备更新，请先恢复再保存"}`，前端会把这句话直接显示给用户，不会自动覆盖。
- 一个账号一份存档，键用会话里的账号标识，不要在 URL 或响应里暴露。
- 删除账号时同步删除存档，日志里不保留 `data` 内容。

## 4. 部署与密钥

Worker 的环境变量（名字可自定，但仓库里**一律不出现具体值**）：

- `ALIYUN_SMS_KEY_ID` / `ALIYUN_SMS_KEY_SECRET` / `ALIYUN_SMS_SIGN_NAME` / `ALIYUN_SMS_TEMPLATE_CODE`
- `MAIL_API_KEY` / `MAIL_FROM`（用于邮箱验证码）
- 存档用 Durable Object 或 KV 绑定，例如 `STUDY_STORE`

要求：

1. 密钥只放 Worker 环境变量或 Secret，绝不写进仓库、前端代码或提交信息。
2. 学生数据只按账号存，接口不回传他人数据；日志脱敏手机号与邮箱（如 `138****0000`）。
3. 短信与邮件模板里不要带学生姓名、学校、成绩。
4. 没有配置发信时 `/api/auth` 的 `channels` 返回空数组，前端保持「筹备中」提示。

## 5. 前端对应位置

- `app.js` 的 `authRequest(action, body, path)`、`authCheck(state)`、`studyBody(auth, extra)`、`setupAuth(box, hooks)`：验证码表单与状态渲染。
- `app.js` 的 `call(action, extra)`：存档四接口的调用与错误抛出。
- `auth.test.cjs`：用模拟接口覆盖未开通、过期、重复提交、断网、超时、不写 localStorage。
- `check.cjs`：覆盖云端存档校验、覆盖保护、自动保存与恢复的合并逻辑。

## 6. 发布包限制与拆包

静态页与知识页由 `release.cjs` 打包成 `bundle.json`，提交到 `site-release` 分支，Worker 从这里读。仓库侧把单次响应上限设为 800000 字符 / 1000000 字节，`release.test.cjs` 会守住这条线。这个数字不是平台硬限制，而是按「Worker 把整包读成字符串再 `JSON.parse`」的用法留出的报警线：1 MB 以内解析开销可以忽略，超过就该改走拆包，而不是继续抬高。

如果 Worker 侧实测整包解析的耗时或内存吃紧（例如免费套餐 CPU 时间打满），把上限压回 500000 字符 / 650000 字节并改用下面的拆包形态，前端不需要任何改动。

仓库侧已经准备好拆包：运行 `node release.cjs --split dist` 会生成

```
dist/
  bundle.json        只含六个网页文件（约 315000 字符，比整包小约三成半）
  pages.json         路由 → 文件映射，{"pages":{"/open/learn/axis":"pages/learn/axis.html"}}
  pages/…            120 个知识页，每页一个静态文件（合计约 231000 字节）
```

`split.cjs` 负责写入与命名：`/open/` → `pages/index.html`，`/open/learn/` → `pages/learn/index.html`，`/open/learn/axis` → `pages/learn/axis.html`，`/open/sitemap.xml` → `pages/sitemap.xml`。`split.test.cjs` 断言每个文件与 bundle 里的同名页面逐字一致、映射覆盖全部路由、路径不会跳出 `pages/`，并守住「精简 bundle 至少缩小三成」。

Worker 要做的只有三件事：

1. 发布时把 `dist/pages/` 与 `dist/pages.json` 一起放到静态存储（R2 或仓库目录），`bundle.json` 仍按现在的路径读。
2. 请求 `/open/...` 时先查 `pages.json`，命中就直接返回对应文件（`Content-Type: text/html; charset=utf-8`，`Cache-Control: public, max-age=3600`）；`sitemap.xml` 用 `application/xml`。
3. 没命中再走现有逻辑（返回 404 或回落到首页），`/open/` 与 `/open/learn/` 由映射里的 `index.html` 提供，不需要额外规则。

改完之后 bundle 只剩六个文件，知识页数量可以继续加而不挤占上限；在此之前发布包仍走单文件形态，每次加内容都要先用 `node release.test.cjs` 量体积。
