# 陈昭宇个人学术主页

- 独立中文入口：https://schwindelchen.github.io/
- 独立英文入口：https://schwindelchen.github.io/en/
- 中文研究页：https://schwindelchen.github.io/research.html
- 英文研究页：https://schwindelchen.github.io/en/research.html

静态 HTML、CSS 与少量原生 JavaScript；GitHub Pages 发布。正式页面使用奶黄照片版，本地 `?theme=minimal` 仍可预览黑白版。

## 内容和构建

正文只编辑 `content.js`，其中 `person.orcid` 同时控制可见 ORCID 链接和 JSON-LD 标识。详见 `EDITING.md`。四个 HTML 页面的正文和 head 均由构建生成，不要直接编辑生成区。

本地修改后运行（仅依赖 Node.js 20+，无需 npm install）：

```sh
node scripts/build-static.mjs
node scripts/check-seo.mjs
git add content.js seo.config.mjs index.html research.html en/index.html en/research.html robots.txt sitemap.xml
git commit -m "Update homepage"
git push origin main
```

按实际修改范围添加其他文件。GitHub Actions `.github/workflows/pages.yml` 会在每次 main 分支推送时重新生成 HTML 和索引文件，再发布；在 GitHub 上只编辑内容源也会自动生效。中英文各自生成单一语言正文，禁用 JavaScript 也能读取。四页导航的 EN / 中文按钮均为真实链接，主页与主页、研究页与研究页对应跳转；不再读取或保存语言偏好，URL 决定语言。中文入口的 `site-ui.js` 只保留本地排版预览；独立英文页面无需 JavaScript。

## SEO 维护

- `seo.config.mjs` 的 `metadata.home.zh/en` 管理两个主页的 Title 和 Description；`metadata.research.zh/en` 管理研究页。
- 同一文件的 `pages` 管理规范 URL、语言和页面对应关系。新增真正独立的公开页面时，添加页面模板及配置；不要把 `index.html` 别名、锚点或 `?theme=` 等参数页加入 sitemap。
- `scripts/build-static.mjs` 从这些配置生成 canonical、双向 hreflang（`zh-CN`、`en`、`x-default`）、Open Graph、Twitter Card 和 JSON-LD；元数据与 URL 对应的语言一致。中文版本位于根目录，英文版本位于 `/en/`；不会通过 JavaScript 在同一 URL 下换成另一种语言。
- `sitemap.xml` 自动列出四个规范页面及对应语言；不生成 `lastmod`，避免把每次构建时间冒充内容更新时间。无需手动维护两套 URL 清单。
- `robots.txt` 由构建生成，允许访问公开页面并声明 sitemap；调整规则请改构建脚本末尾。页面没有 `noindex`，也没有 User-Agent 差异输出。
- GitHub Pages 上 `/index.html` 和 `/en/index.html` 是既有目录首页别名，保持旧书签可访问，用 canonical 指向 `/` 和 `/en/`；内部首页链接统一用目录地址。本站不依赖 GitHub Pages 不支持的 `.htaccess` / `_redirects`。

## 学术身份和分享图

主页使用 `ProfilePage.mainEntity`，研究页使用 `WebPage.about`，指向共同的 `https://schwindelchen.github.io/#person`；每页内嵌完整的同一份 Person 节点。

姓名来自 `content.js`；机构、别名、研究主题等确认信息在 `seo.config.mjs` 的 `identity`。新增真实的学术档案时，添加到 `identity.sameAs`，同时在合适正文区域加入可见链接，然后重新构建。不要填入同名者档案，也不要将邮箱或未经确认的账号当作 sameAs。ORCID 自动加入，无需重复填写。

ORCID 图标 `assets/orcid.svg` 原样采用 ORCID 官方提供的绿色 SVG：
https://orcid.org/assets/vectors/orcid.logo.icon.svg

展示规范：https://info.orcid.org/documentation/integration-guide/orcid-id-display-guidelines/

原始照片 `assets/zhaoyu-chen.jpg` 保留；页面及社交分享使用同一照片的 1200×1800 压缩副本 `assets/zhaoyu-chen-web.jpg`。替换照片时同步更新 `seo.config.mjs` 中的 `image` 路径与实际尺寸，保持 alt 与人物一致。

## 搜索平台验证与提交（需站长本人登录）

1. Google Search Console：https://search.google.com/search-console/ 。添加 URL 前缀属性 `https://schwindelchen.github.io/`，选择 HTML 文件验证，下载平台真实提供的 `google….html` 并放到仓库根目录，原名、原文保留，提交推送。确认该地址能直接 HTTP 200 访问后，回平台验证。github.io 托管子域不使用你无法控制的 github.io DNS 验证。
2. Bing Webmaster Tools：https://www.bing.com/webmasters/ 。可导入已验证的 Search Console，或下载平台提供的 `BingSiteAuth.xml` 放到根目录再部署。Bing 的文件验证通常是 XML，勿自行编造 HTML 验证码。
3. 百度搜索资源平台：https://ziyuan.baidu.com/ 。若平台接受当前域名并提供文件验证，将其真实的 `baidu_verify_….html` 等验证文件原样放在根目录、部署并验证。平台是否接受 github.io 及开放哪些提交能力，以登录后的实际界面为准。
4. 验证文件不要加入 sitemap，也不要放到 `en/`；构建不会删除这些根目录验证文件。若平台只能提供 meta 验证，在构建脚本 `head()` 中按其原值添加，不能仅手改生成的 HTML。
5. 验证后提交 `https://schwindelchen.github.io/sitemap.xml`，再分别检查 `/`、`/en/` 和两个研究页。可使用平台的 URL 检查/请求收录功能，查看抓取或索引问题。无需为每个语言子目录重新创建站点属性。

技术可抓取不等于已收录或保证排名；真实的外部学术页面/ORCID 回链有助于身份识别，收录由各搜索引擎决定。不要为提交而捏造外链、身份或验证码。

## 实现依据

- 多语言对应：https://developers.google.com/search/docs/specialty/international/localized-versions
- ProfilePage：https://developers.google.com/search/docs/appearance/structured-data/profile-page
- Schema.org：https://schema.org/ProfilePage 和 https://schema.org/Person

本地静态检查 `node scripts/check-seo.mjs` 解析生成后的 HTML，检查元数据、结构化数据、索引清单与站内链接。部署后仍需检查公开 URL 的 HTTP 状态和实际页面。
