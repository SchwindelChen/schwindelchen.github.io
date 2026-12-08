# 如何修改主页文案

以后修改个人简介、研究方向、论文、荣誉、公共传播和联系方式时，主要修改根目录下的 `content.js`，不需要修改 `index.html`、`research.html` 或 CSS 文件。

## 在 GitHub 网页上修改

1. 打开仓库：`SchwindelChen/schwindelchen.github.io`
2. 点击 `content.js`。
3. 点击右上角铅笔图标（Edit this file）。
4. 修改对应的 `zh` 中文字段或 `en` 英文字段。
5. 点击右上角 `Commit changes`。
6. 等待 GitHub 自动把 `content.js` 生成静态正文并重新发布，网页就会更新。

## 文案位置

- `person`：姓名、身份、首页简介
- `person.orcid`：ORCID iD（自动同步主页链接与结构化数据）
- `about`：个人简介两段文字
- `research`：研究方向和近期关注议题
- `selected`：首页代表性成果卡片
- `honors`：主要个人荣誉
- `publicCommunication`：公共传播
- `contact`：邮箱
- `published`：已发表及录用成果、摘要、关键词和会议汇报
- `working`：工作论文

每一条双语内容都由 `zh` 和 `en` 两个字段组成。只改中文时修改 `zh`，只改英文时修改 `en`。

中文入口仅输出中文正文，`/en/` 仅输出英文正文。导航上的 EN / 中文链接会跳转到对应语言的同一页面，不再做页内替换或记忆语言偏好。英文姓名、英文原题和公众号名称等专名按原样保留。

## 注意

- 保留英文或中文字符串两侧的引号和末尾逗号。
- 正式网站默认使用奶黄色＋照片版。
- 在线网站不会提供排版切换，始终使用奶黄色＋照片版。
- 私下在电脑本地打开网页时，可以用 `?theme=minimal` 预览黑白极简版。
- `style.css`、`style-minimal.css` 和 `style-photo-cream.css` 属于排版文件，除非要改设计，否则不要修改。
- `index.html` 和 `research.html` 中的正文由 `content.js` 自动生成，不要直接修改生成的正文区块。
- `en/index.html`、`en/research.html` 同样自动生成。四个页面在无 JavaScript 时都能显示正文。
- 搜索标题和简介修改 `seo.config.mjs` 的 `metadata`，不要直接改页面 head。
- 本地修改后运行 `node scripts/build-static.mjs` 和 `node scripts/check-seo.mjs`，提交相关源文件和生成文件；在 GitHub 上改源文件并提交则由 Actions 自动生成和发布。
- sitemap、robots、JSON-LD、站长平台验证文件的维护方法见 `README.md`。
