// 语言由 URL 决定，切换使用普通链接。此脚本仅保留本地排版预览。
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
