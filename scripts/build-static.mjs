import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";
import { siteUrl, image, metadata, identity, pages } from "../seo.config.mjs";

const projectRoot = new URL("../", import.meta.url);
const contentSource = await readFile(new URL("content.js", projectRoot), "utf8");

function render(pathname) {
  let renderedHtml = "";
  const siteMain = {};

  Object.defineProperty(siteMain, "innerHTML", {
    get: () => renderedHtml,
    set: (value) => { renderedHtml = value; },
  });

  const context = vm.createContext({
    window: { location: { pathname } },
    document: {
      getElementById(id) {
        if (id !== "site-main") throw new Error(`Unexpected element id: ${id}`);
        return siteMain;
      },
    },
  });

  new vm.Script(contentSource, { filename: "content.js" }).runInContext(context);
  return { html: renderedHtml.trim(), content: context.window.siteContent };
}

const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const absolute = (path) => new URL(path, siteUrl).href;
const json = (value) => JSON.stringify(value, null, 2).replaceAll("<", "\\u003c");
const alternatives = (page) => pages.filter((other) => other.key === page.key);

function structuredData(page, content) {
  const url = absolute(page.path);
  const personId = `${siteUrl}#person`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": page.key === "home" ? "ProfilePage" : "WebPage",
        "@id": `${url}#webpage`, url,
        name: metadata[page.key][page.locale].title,
        description: metadata[page.key][page.locale].description,
        inLanguage: page.language,
        [page.key === "home" ? "mainEntity" : "about"]: { "@id": personId },
      },
      {
        "@type": "Person", "@id": personId,
        name: content.person.nameEn,
        alternateName: identity.alternateName,
        url: siteUrl,
        image: absolute(image.path),
        jobTitle: identity.jobTitle,
        affiliation: identity.affiliation,
        alumniOf: identity.alumniOf,
        sameAs: [...new Set([`https://orcid.org/${content.person.orcid}`, ...identity.sameAs])],
        identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: content.person.orcid, url: `https://orcid.org/${content.person.orcid}` },
        knowsAbout: identity.knowsAbout,
      },
    ],
  };
}

function head(page, content) {
  const { title, description } = metadata[page.key][page.locale];
  const en = page.locale === "en";
  const prefix = en ? "../" : "";
  const url = absolute(page.path);
  const locale = en ? "en_US" : "zh_CN";
  const alt = en ? "Zhaoyu Chen, PhD student in Political Economy at the School of Economics, Peking University" : "陈昭宇，北京大学经济学院政治经济学博士研究生肖像";
  const tags = [
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...alternatives(page).map((other) => `<link rel="alternate" hreflang="${other.language}" href="${absolute(other.path)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${absolute(alternatives(page).find((other) => other.locale === "zh").path)}" />`,
    `<meta property="og:type" content="${page.key === "home" ? "profile" : "website"}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    '<meta property="og:site_name" content="陈昭宇 | Zhaoyu Chen" />',
    `<meta property="og:locale" content="${locale}" />`,
    `<meta property="og:locale:alternate" content="${en ? "zh_CN" : "en_US"}" />`,
    `<meta property="og:image" content="${absolute(image.path)}" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    `<meta property="og:image:width" content="${image.width}" />`,
    `<meta property="og:image:height" content="${image.height}" />`,
    `<meta property="og:image:alt" content="${alt}" />`,
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:url" content="${url}" />`,
    `<meta name="twitter:image" content="${absolute(image.path)}" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
    `<link rel="stylesheet" href="${prefix}style.css" />`,
    `<link ${en ? "" : 'id="theme-style" '}rel="stylesheet" href="${prefix}style-photo-cream.css" />`,
    `<script type="application/ld+json">\n${json(structuredData(page, content))}\n    </script>`,
  ];
  return `  <head>\n    <!-- Generated from seo.config.mjs and content.js; edit those sources. -->\n    ${tags.join("\n    ")}\n  </head>`;
}

function header(page, content) {
  const en = page.locale === "en";
  const home = page.key === "home";
  const labels = en ? ["Home", "Research", "Honors", "Contact"] : ["首页", "研究", "荣誉", "联系"];
  const opposite = alternatives(page).find((other) => other.locale !== page.locale);
  const languageHref = `${en ? "../" : ""}${opposite.path || ""}`;
  const brand = en ? escapeHtml(content.person.nameEn) : `${escapeHtml(content.person.nameZh)} <span>| ${escapeHtml(content.person.nameEn)}</span>`;
  return `<header class="site-header"><div class="container nav-wrap">
      <a class="brand" href="./">${brand}</a>
      <nav aria-label="${en ? "Main navigation" : "主导航"}">
        <a${home ? ' class="active"' : ""} href="./">${labels[0]}</a>
        <a${home ? "" : ' class="active"'} href="research.html">${labels[1]}</a>
        <a href="${home ? "" : "./"}#honors">${labels[2]}</a>
        <a href="${home ? "" : "./"}#contact">${labels[3]}</a>
        <a class="language-toggle" id="language-toggle" href="${languageHref}" hreflang="${opposite.language}" lang="${opposite.language}" aria-label="${en ? "Switch to Chinese" : "切换为英文网页"}">${en ? "中文" : "EN"}</a>
      </nav>
    </div></header>`;
}

async function writeStaticPage(page) {
  const { file: filename } = page;
  const pageUrl = new URL(filename, projectRoot);
  const pageSource = await readFile(pageUrl, "utf8");
  const mainPattern = /(<main\b[^>]*\bid=["']site-main["'][^>]*>)[\s\S]*?(<\/main>)/;

  if (!mainPattern.test(pageSource)) {
    throw new Error(`Could not find #site-main in ${filename}`);
  }

  const { html, content } = render(`/${filename}`);
  const prefix = page.locale === "en" ? "../" : "";
  const portraitAlt = page.locale === "en" ? "Portrait of Zhaoyu Chen, PhD student in Political Economy, School of Economics, Peking University" : "陈昭宇，北京大学经济学院政治经济学博士研究生肖像";
  const renderedHtml = html.replace(/<img src="(?:\.\.\/)?assets\/zhaoyu-chen.jpg" alt="[^"]*" \/>/g,
    `<img src="${prefix}${image.path}" alt="${portraitAlt}" width="${image.width}" height="${image.height}" fetchpriority="high" decoding="async" />`);
  let generatedPage = pageSource.replace(
    mainPattern,
    (_match, openingTag, closingTag) => `${openingTag}\n      <!-- Static content generated from content.js; do not edit this block directly. -->\n${renderedHtml}\n    ${closingTag}`,
  );
  generatedPage = generatedPage.replace(/^[ \t]*<head>[\s\S]*?<\/head>/m, head(page, content));
  generatedPage = generatedPage.replace(/<html lang="[^"]+">/, `<html lang="${page.language}">`);
  generatedPage = generatedPage.replace(/<body(?: class="[^"]*")?>/, `<body class="${page.locale === "en" ? "is-en " : ""}theme-photo-cream">`);
  generatedPage = generatedPage.replace(/<header\b[^>]*>[\s\S]*?<\/header>/, header(page, content));
  // 所有内部首页链接使用目录规范 URL；/index.html 兼容旧书签，由 canonical 合并。
  generatedPage = generatedPage.replaceAll('href="index.html', 'href="./');
  if (page.locale === "zh") {
    generatedPage = generatedPage.replaceAll("Built with HTML &amp; CSS · GitHub Pages", "基于 HTML 与 CSS 构建 · GitHub Pages");
    generatedPage = generatedPage.replace(/<span class="lang-en">[^<]*<\/span>/g, "").replace(/<span class="lang-zh">([^<]*)<\/span>/g, "$1");
    generatedPage = generatedPage.replace(/\s*<script(?: src="content.js")?>[\s\S]*?<\/script>/g, "");
    generatedPage = generatedPage.replace(/\s*<script src="site-ui.js"[^>]*><\/script>/g, "");
    generatedPage = generatedPage.replace("  </body>", '    <script src="site-ui.js" defer></script>\n  </body>');
  } else {
    // 独立英文页只需静态内容，不再下载、重新渲染同一份正文。
    generatedPage = generatedPage.replace(/\s*<script src="\.\.\/content.js"><\/script>/g, "");
  }
  await writeFile(pageUrl, generatedPage);
}

for (const page of pages) await writeStaticPage(page);

const urls = pages.map((page) => `  <url>\n    <loc>${absolute(page.path)}</loc>\n${alternatives(page).map((other) => `    <xhtml:link rel="alternate" hreflang="${other.language}" href="${absolute(other.path)}" />`).join("\n")}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absolute(alternatives(page).find((other) => other.locale === "zh").path)}" />\n  </url>`);
await writeFile(new URL("sitemap.xml", projectRoot), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
await writeFile(new URL("robots.txt", projectRoot), `User-agent: *\nAllow: /\n\nSitemap: ${absolute("sitemap.xml")}\n`);

console.log("Generated static content in the Chinese and English pages");
