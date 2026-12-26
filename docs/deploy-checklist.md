# 上线核查清单

发布链路是两段：GitHub Actions 把 `release.cjs` 打包出的 `bundle.json` 提交到 `site-release` 分支；官网 Cloudflare Worker 再把这个包读出来分发给 `/open/*`。两段都可能失败，要分开看。

## 1. 先看仓库这一半

```powershell
node release.cjs > $null            # 组装，明细走 stderr
git fetch origin site-release
git log --oneline origin/site-release -3
```

`site-release` 最新提交的 message 形如 `Site <main 的 sha>`。如果它落后于 `main`，说明 Actions 的 publish 没跑成：看 `Actions → 学习工具检查 → publish` 的日志，常见原因是 `github.actor` 不是站主，或 verify 没过。

## 2. 再看线上这一半

```powershell
$r = Invoke-WebRequest -Uri "https://dunbaobao.com/open/practice.html?t=$([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())"
$r.Headers['X-Dunbao-Version']
```

响应头 `X-Dunbao-Version` 就是 Worker 当前在用的包里的 `sha` 字段。它必须等于 `main` 的最新提交；如果一直停在某个旧提交，而 `site-release` 已经有更新的 `Site …`，就是 Worker 侧没换包。

README 写的是每 15 分钟检查一次，正常情况十分钟内就会变。超过一小时没动，按第 3 节处理。

## 3. Worker 侧没换包时怎么查

Worker 代码不在本仓库，只能在 Cloudflare 控制台处理：

1. Workers & Pages → 绑定 `dunbaobao.com` 的那个 Worker → **Logs**，选 `Real-time` 或看过去的 Cron 记录，重点找拉取 `bundle.json` 的报错（403、超时、解析失败）。
2. 看 **Settings → Variables**：拉取私有内容用的令牌过期会让每次检查都失败，而线上继续用上一次成功的包。
3. 如果日志里是体积相关的拒绝，把 Worker 里对包的字符数/字节数上限调大，或改成分页读 `pages.json`。
4. 改完 **Deploy**，再回到第 2 节看版本号是否变成 `main` 的最新提交。

## 4. 已经观察到的数据（2026-12）

| site-release 提交 | 包大小（字节） | 线上是否生效 |
| --- | --- | --- |
| 82c3c7d | 609104 | 是 |
| 03a4286 | 616424 | 是 |
| efde160 | 625684 | 是 |
| 1b05d4b | 631081 | 是（修复前） |
| 0d5185e | 667275 | 否 |
| 9545e08 | 667275 | 否 |
| 84134b2 | 704823 | 否 |
| 19207bb | 708167 | 否 |

2026-12-26 已定位并修复两项独立原因。旧 Worker 拒绝超过 500000 字符的包，同时只接受旧快照中的六个文件。现与 release.cjs 对齐，要求小于 800000 个 JavaScript 字符且小于 1000000 个 UTF-8 字节。新增 wordmeta.js 的分发路径，拉取新包要求七个文件齐全，旧版六文件仅用于已存储的回退。后续增加文件时必须同步修改两端的允许清单。上线后还需检查 /open/wordmeta.js 的版本与首页一致。

## 5. 提交前自检

- 六组测试：`check.cjs`、`practice.test.cjs`、`practice.ui.test.cjs`、`auth.test.cjs`、`release.test.cjs`、`split.test.cjs`。
- `release.test.cjs` 会打印当前包大小与剩余余量；余量小于 10 万字符时，先考虑拆包再继续加内容。
- 任何密钥、学生数据、联系方式都不进仓库，也不进 `bundle.json`（`release.cjs` 里有私钥与 token 的形态检查）。
