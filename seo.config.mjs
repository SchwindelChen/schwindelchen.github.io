// 搜索与分享信息的唯一配置源；修改后运行 node scripts/build-static.mjs。
export const siteUrl = "https://schwindelchen.github.io/";
export const image = { path: "assets/zhaoyu-chen-web.jpg", width: 1200, height: 1800 };
export const metadata = {
  home: {
    zh: {
      title: "陈昭宇（Zhaoyu Chen）| 北京大学经济学院",
      description: "陈昭宇，北京大学经济学院政治经济学博士研究生。主要研究领域为马克思主义政治经济学与发展政治经济学，关注技术变迁、资本积累、收入分配、产业结构与经济增长。个人简介、学术论文及研究项目。",
    },
    en: {
      title: "Zhaoyu Chen | School of Economics, Peking University",
      description: "Zhaoyu Chen is a PhD student in Political Economy at the School of Economics, Peking University. His research focuses on Marxian political economy, economic development, technological change, capital accumulation, income distribution, structural change, and economic growth.",
    },
  },
  research: {
    zh: {
      title: "学术研究与论文 | 陈昭宇 | 北京大学经济学院",
      description: "陈昭宇，北京大学经济学院政治经济学博士研究生的学术论文、工作论文与会议汇报，涵盖马克思主义政治经济学、国家理论、竞争理论、劳动生产率与经济增长。",
    },
    en: {
      title: "Research and Papers | Zhaoyu Chen | Peking University Economics",
      description: "Publications, working papers, and conference presentations by Zhaoyu Chen, a PhD student in Political Economy at the School of Economics, Peking University. Research on Marxian political economy, state theory, competition, labor productivity, and economic growth.",
    },
  },
};

// 姓名、ORCID 与邮箱读取 content.js；这里不维护第二套个人简介或论文。
export const identity = {
  alternateName: ["陈昭宇", "Chen Zhaoyu"],
  jobTitle: "PhD Student in Political Economy",
  affiliation: {
    "@type": "Organization",
    name: "School of Economics, Peking University",
    alternateName: "北京大学经济学院",
    parentOrganization: { "@type": "CollegeOrUniversity", name: "Peking University", url: "https://www.pku.edu.cn/" },
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Wuhan University", alternateName: "武汉大学" },
  // 仅添加真实、已确认的公开学术档案；ORCID 会自动加入 sameAs。
  sameAs: [],
  knowsAbout: [
    "Marxian Political Economy", "Political Economy of Development", "Technological Change",
    "Capital Accumulation", "Income Distribution", "Structural Change", "Economic Growth", "Input–Output Analysis",
  ],
};

export const pages = [
  { file: "index.html", path: "", language: "zh-CN", key: "home", locale: "zh" },
  { file: "en/index.html", path: "en/", language: "en", key: "home", locale: "en" },
  { file: "research.html", path: "research.html", language: "zh-CN", key: "research", locale: "zh" },
  { file: "en/research.html", path: "en/research.html", language: "en", key: "research", locale: "en" },
];
