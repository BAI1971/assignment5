# Assignment 5 · 白名睿个人简历 + 作品集

《新媒体交互设计》第 5 次作业：**设计并制作自己的个人网站**，内容为「个人简历 + 作品集」，
数据来自 `info.md` 的简历信息与四次课程作业 / 代表作链接。

在线地址：<https://bai1971.github.io/assignment5/>

## 内容

| 页面 | 内容 |
|---|---|
| `index.html` | 首页：个人简历（基本信息、舞台与赛场、组织与社团、内容创作与推普、平时在做的事）+ 四张作品卡 + 技能墙 + 联系区 + 数据统计 |
| `index01.html` | 作品 01 · 名睿手记（第 2 次作业，个人博客） |
| `index02.html` | 作品 02 · 涵化效果（第 3 次作业，传播学知识交互页） |
| `index03.html` | 作品 03 · 无人生还（第 4 次作业，悬疑主题演示） |
| `index04.html` | 作品 04 · openGym 白师定制版（期末项目，开源软件二次开发） |

每个二级页含作品说明、做法、亮点、作品信息与外链，以及上一 / 下一个作品的导航。
首页与四个二级页的外链均指向已上线的作品地址。

## 结构

```
assignment5/
├── index.html          首页
├── index01.html        二级页面（作品 01）
├── index02.html        二级页面（作品 02）
├── index03.html        二级页面（作品 03）
├── index04.html        二级页面（作品 04）
├── images/             q-avatar.png / favicon.svg / work-01..04.jpg（四张作品缩略图）
├── other/              site.css / site.js / avatar3d.js / three.min.js
├── info.md             简历与作品数据源
├── readme.md           本文件（项目说明）
├── Brief.md            任务书
├── PRD.md              产品需求
├── Plan.md             实施计划与决策记录
├── Design.md           视觉与交互设计
├── Skills.md           用到的能力与工具
├── Agent.md            行为准则与指挥 AI 的过程
├── Handoff.md          交接文档
└── .nojekyll           GitHub Pages 静态直出
```

过程文档共 8 份（含 `readme.md`），对应任务书正文列出的 Readme / Brief / PRD / Plan /
Design / Skills / Agent / Handoff；目录树只画了 5 份，此处按 8 份补齐。
`info.md` 是首页与二级页文案的唯一数据源，改内容先改它。

## 技术

- 语义化 HTML + 手写 CSS + 原生 JS，**无前端框架、无构建步骤**，双击 HTML 即可打开。
- 动效与交互：滚动渐显、导航胶囊高亮、滚动进度条、数字计数、卡片 hover 显示「做法要点」、
  明暗主题切换（记住选择）、平滑滚动；右上角可选**氛围音**，由 Web Audio 现场合成低频和声垫，
  无外部音频文件、默认关闭、点击才开启。
- 作品卡使用四个作品各自的真实页面截图（`images/work-0N.jpg`），hover 微放大并浮出做法说明。
- `other/three.min.js` 仅用于首页 hero 的几何线框与点阵装饰背景，
  WebGL 不可用或开启「减少动态效果」时自动降级，不影响内容。
- 首页形象为基于本人照片生成的 Q 版卡通插画（黑发、黑色帽衫、牛仔裤）升级的 three.js 交互 3D 角色；原插画保留为 WebGL 不可用时的降级。
- 内容来源：本人真实简历信息、四次课程作业与期末项目；获奖、任职、文章数量均未虚构。
  openGym 相关媒体素材版权归上游与 Gym visual，本站只放文字说明与外链，不复制其媒体文件。

## 本地预览

```sh
python -m http.server 8080
# 打开 http://localhost:8080/
```

## 部署

GitHub Pages（`BAI1971/assignment5`，main 分支根目录）。仓库通过 GitHub Git Data API
同步本地全部文件；`.nojekyll` 避免下划线路径被 Jekyll 处理。

---

白名睿 · 西北大学新闻传播学院 · 2026
