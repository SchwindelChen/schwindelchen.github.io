// 无第三方依赖；检查生成后的文件，而非仅检查模板。
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { siteUrl, metadata, pages } from "../seo.config.mjs";

const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => attrs(m[0]));
const decode = (value) => value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">");
const all = new Map(await Promise.all(pages.map(async (page) => [page.file, await read(page.file)])));
let personSource;
for (const page of pages) {
  const html = all.get(page.file);
  const url = new URL(page.path, siteUrl).href;
  const label = page.file;
  const links = tags(html, "link");
  const metas = tags(html, "meta");
  const meta = (key) => metas.find((m) => m.name === key || m.property === key)?.content;
  assert.equal(decode(html.match(/<title>([^<]+)<\/title>/)[1]), metadata[page.key][page.locale].title, `${label}: title`);
  assert.equal(decode(meta("description")), metadata[page.key][page.locale].description, `${label}: description`);
  assert.equal(tags(html, "html")[0].lang, page.language);
  assert.equal(links.filter((l) => l.rel === "canonical").length, 1);
  assert.equal(links.find((l) => l.rel === "canonical").href, url);
  const alternates = links.filter((l) => l.rel === "alternate");
  assert.equal(alternates.length, 3);
  for (const other of pages.filter((p) => p.key === page.key)) {
    assert(alternates.some((l) => l.hreflang === other.language && l.href === new URL(other.path, siteUrl).href), `${label}: hreflang ${other.language}`);
  }
  assert.equal(alternates.find((l) => l.hreflang === "x-default").href, new URL(pages.find((p) => p.key === page.key && p.locale === "zh").path, siteUrl).href);
  assert.equal(meta("og:url"), url);
  assert.equal(decode(meta("og:title")), metadata[page.key][page.locale].title);
  assert.equal(decode(meta("og:description")), metadata[page.key][page.locale].description);
  assert.equal(meta("twitter:image"), meta("og:image"));
  assert.equal(meta("twitter:card"), "summary");
  assert(!metas.some((m) => /robots|googlebot|bingbot|baiduspider/i.test(m.name || "") && /noindex|nofollow/i.test(m.content || "")));
  assert.equal(tags(html, "h1").length, 1, `${label}: single H1`);
  assert(tags(html, "h2").length >= 2);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert(main.length > 2500, `${label}: static body`);
  if (page.key === "home") assert(main.includes("北京大学") || main.includes("Peking University"));
  if (page.key === "research") {
    assert.equal(tags(main, "article").length, 8, `${label}: publication and working-paper count`);
    assert(main.includes('class="authors"') && main.includes("Beyond the Myth of Synthesis"));
    assert(main.includes(page.locale === "zh" ? "会议汇报" : "Conference presentation"));
  } else {
    const orcid = tags(main, "a").find((a) => a.href === "https://orcid.org/0009-0005-9530-4852");
    assert(orcid, `${label}: ORCID`);
    assert.equal(orcid.target, "_blank");
    assert(orcid.rel.includes("noopener") && orcid.rel.includes("noreferrer") && orcid["aria-label"]);
    assert(main.includes(page.locale === "zh" ? "武汉大学" : "Wuhan University"));
    const portrait = tags(main, "img").find((i) => i.src.includes("zhaoyu-chen-web.jpg"));
    assert(portrait.alt.includes(page.locale === "zh" ? "北京大学经济学院" : "Peking University"));
  }
  const scripts = tags(html, "script");
  assert(!scripts.some((s) => /content.js$/.test(s.src || "")), `${label}: body must not require JS rendering`);
  const schemaScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(schemaScripts.length, 1);
  const graph = JSON.parse(schemaScripts[0][1])["@graph"];
  const person = graph.find((n) => n["@type"] === "Person");
  assert.equal(person["@id"], `${siteUrl}#person`);
  assert.equal(person.name, "Zhaoyu Chen");
  assert(person.sameAs.includes("https://orcid.org/0009-0005-9530-4852"));
  assert.equal(person.identifier.value, "0009-0005-9530-4852");
  if (personSource) assert.deepEqual(person, personSource, `${label}: shared identity`);
  personSource = person;
  assert.equal(graph[0]["@type"], page.key === "home" ? "ProfilePage" : "WebPage");
  assert.equal((graph[0].mainEntity || graph[0].about)["@id"], person["@id"]);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, `${label}: duplicate IDs`);
  const toggle = tags(html, "a").find((a) => a.id === "language-toggle");
  const opposite = pages.find((p) => p.key === page.key && p.locale !== page.locale);
  assert(toggle, `${label}: crawlable language link`);
  assert.equal(new URL(toggle.href, url).href, new URL(opposite.path, siteUrl).href, `${label}: corresponding language page`);
  assert.equal(toggle.hreflang, opposite.language);
  if (page.locale === "zh") {
    assert(!html.includes('class="lang-en"'), `${label}: no duplicate English spans`);
    assert(!main.includes("Zhaoyu Chen is a Ph.D.") && !main.includes("My main research areas"));
  }
  // 解析所有站内链接、图片、CSS、脚本和锚点；不访问外网。
  for (const item of [...tags(html, "a"), ...links, ...tags(html, "img"), ...scripts]) {
    const href = item.href || item.src;
    if (!href) continue;
    const target = new URL(decode(href), url);
    if (target.origin !== new URL(siteUrl).origin) continue;
    const targetFile = decodeURIComponent(target.pathname).slice(1) + (target.pathname.endsWith("/") ? "index.html" : "");
    assert((await stat(fileURLToPath(new URL(targetFile, root)))).isFile(), `${label}: ${href}`);
    if (target.hash && targetFile.endsWith(".html")) {
      const source = all.get(targetFile) || await read(targetFile);
      assert(source.includes(`id="${target.hash.slice(1)}"`), `${label}: broken anchor ${href}`);
    }
  }
  console.log(`PASS ${label}: metadata, schema, static content, links`);
}
const sitemap = await read("sitemap.xml");
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.deepEqual(locations.sort(), pages.map((p) => new URL(p.path, siteUrl).href).sort());
assert.equal(new Set(locations).size, 4);
assert(!sitemap.includes("lastmod") && !sitemap.includes("?theme="));
assert.equal([...sitemap.matchAll(/<xhtml:link /g)].length, 12);
const robots = await read("robots.txt");
assert(robots.includes("User-agent: *") && robots.includes("Allow: /") && robots.includes(`Sitemap: ${siteUrl}sitemap.xml`));
assert(!robots.includes("Disallow:"));
console.log("PASS robots.txt and sitemap.xml: 4 canonical URLs, 12 language alternates, no invented dates");
