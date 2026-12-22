# Assignment 5 · 白名睿个人简历 + 作品集

《新媒体交互设计》第 5 次作业：**设计并制作自己的个人网站**，内容为「个人简历 + 作品集」，
数据来自 `info.md` 的简历信息与四次课程作业 / 代表作链接。

在线地址：<https://bai1971.github.io/assignment5/>

## 内容

| 页面 | 内容 |
|---|---|
| `index.html` | 首页：签名遮罩 Hero、About Me、3D 形象舞台、个人经历（奖项与经历合并）、个人作品（4 作品 + 博客站 + 抖音入口）、联系方式（仅邮箱） |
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
`info.md` 是简历信息与二级页文案的主要数据源；首页正文按本人最新介绍单独维护，改简历数据先改 `info.md`。

## 技术

- 语义化 HTML + 手写 CSS + 原生 JS，**无前端框架、无构建步骤、无运行时 CDN 依赖**，双击 HTML 即可打开。
- 视觉系统参考 mimo.xiaomi.com：暖白画布 `#FAF7F5`、纯黑墨、1px 黑线为唯一结构线，
  无圆角 / 无阴影 / 无渐变，显示体大字距 + 衬线正文的双字体张力。
- **签名交互**：Hero 双层水印矩阵，6 个递减阻尼轨迹点驱动动态 `clip-path` 遮罩——
  鼠标静止为圆、快速移动拉伸成胶囊、停下回弹成圆；圆内显示另一层白色水印与英文标题。
- 其他交互：自定义光标（点 + 延迟环，difference 混合）、逐字浮现、
  作品编号行 hover 反白 + 浮动预览跟随光标、点击遮幕转场、Hero 滚动退场、速度感应跑马灯、
  阅读进度条、坐标与时钟 HUD、滚动渐显与数字计数。
- **滚动驱动交互**：右侧章节刻度随滚动高亮并可点击跳转、分割线逐块展开、
  巨字横向视差、个人经历 sticky 分组索引（A→E 双向切换）与条目逐个点亮、
  经历卡片 3D 倾斜、邮箱一键复制（剪贴板不可用时自动选中降级）。
- 作品缩略图是四个作品各自的真实页面截图（`images/work-0N.jpg`），用于 hover 浮动预览。
- `other/three.min.js` 用于首页 3D 形象：纯几何建模的 Q 版角色，
  支持拖拽旋转 / 点击挥手 / 双击跳跃 / 视线跟随 / 拖拽脸部捏捏变形并回弹；
  原 Q 版插画保留为 WebGL 不可用时的降级。
- 全站有 `prefers-reduced-motion`、触屏、无 WebGL、无 JS 降级；内容不依赖 JS 才能读。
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
