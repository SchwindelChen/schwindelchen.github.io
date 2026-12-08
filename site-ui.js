// 中文入口的页内语言切换；链接在禁用 JS、复制或新标签打开时指向独立语言页面。
const languageToggle = document.getElementById("language-toggle");
const chineseTitle = document.title;
let savedLanguage = "zh";
try { savedLanguage = localStorage.getItem("site-language-v2") || "zh"; } catch (error) {}

function setLanguage(language) {
  const isEnglish = language === "en";
  document.body.classList.toggle("is-en", isEnglish);
  document.documentElement.lang = isEnglish ? "en" : "zh-CN";
  document.title = isEnglish ? languageToggle.dataset.titleEn : chineseTitle;
  languageToggle.textContent = isEnglish ? "中" : "EN";
  languageToggle.setAttribute("aria-label", isEnglish ? "切换为中文" : "Switch to English");
  languageToggle.setAttribute("hreflang", isEnglish ? "zh-CN" : "en");
  languageToggle.href = isEnglish ? languageToggle.dataset.zhHref : languageToggle.dataset.enHref;
  try { localStorage.setItem("site-language-v2", language); } catch (error) {}
}

languageToggle.addEventListener("click", (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  setLanguage(document.body.classList.contains("is-en") ? "zh" : "en");
});
setLanguage(savedLanguage);

const requestedTheme = new URLSearchParams(window.location.search).get("theme");
const privatePreview = window.location.hostname === "" || ["localhost", "127.0.0.1"].includes(window.location.hostname);
const theme = privatePreview && requestedTheme === "minimal" ? "minimal" : "photo-cream";
document.getElementById("theme-style").href = `style-${theme}.css`;
document.body.classList.remove("theme-photo-cream", "theme-minimal");
document.body.classList.add(`theme-${theme}`);
if (privatePreview) {
  document.querySelectorAll('a[href^="research.html"], a[href^="./"]').forEach((link) => {
    const [path, hash] = link.getAttribute("href").split("#");
    link.href = `${path}?theme=${theme}${hash ? `#${hash}` : ""}`;
  });
}
