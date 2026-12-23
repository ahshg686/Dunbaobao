# 可复用的开源英语学习资源

调研时间 2026-12，只列许可证明确、能和现有词表配合的项目。许可证以仓库 LICENSE 为准，引用前再核对一次版本。

| 项目 | 星标 | 语言 | 许可证 | 能补什么 |
| --- | --- | --- | --- | --- |
| [skywind3000/ECDICT](https://github.com/skywind3000/ECDICT) | 8.8k | Python | MIT | 英汉词典库，含中文释义、音标、词频与考试标签。可给 1176 词的教材词表补音标和词频，做「高频词优先」排序 |
| [cd155/collins-vocabulary](https://github.com/cd155/collins-vocabulary) | 18 | Python | MIT | 柯林斯 1–5 星 13633 词，可导出 TXT/CSV/JSON。可用来分级：把 5 星词标成必背、1 星词降为选背 |
| [hawkhai/wordtap.cn](https://github.com/hawkhai/wordtap.cn) | 43 | JavaScript | Apache-2.0 | 纯浏览器的英语点读工具，查词、音标、发音、跟打都在前端完成。可参考它的点读与跟打交互 |

## 使用建议

- 音标与词频：离线取 ECDICT 的 CSV，只保留本站词表里出现的 1176 个词，生成一份 `word-meta.json` 再引入页面，不要把整库打进发布包。
- 难度分级：柯林斯星级与本项目「必背 / 选背」两层标记可以直接对应，星级只作参考，教材单元顺序仍是主顺序。
- 点读交互：现有打卡页用浏览器自带语音服务发音，够用；若要加跟读与拼写检查，参考 wordtap.cn 的前端做法，不引入后端。
- 以上项目都不含人教版教材词表本身，教材词表仍以本站整理的 `catalog.js` 为准，避免版权与版本错位。
