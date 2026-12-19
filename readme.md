# Assignment 5 · 白名睿个人简历 + 作品集

《新媒体交互设计》第 5 次作业：**设计并制作自己的个人网站**，内容为「个人简历 + 作品集」，
数据来自 `info.md` 式的简历信息与四次课程作业 / 代表作链接。

在线地址：<https://bai1971.github.io/assignment5/>

## 内容

| 页面 | 内容 |
|---|---|
| `index.html` | 首页：个人简历（基本信息、舞台与赛场、组织与社团、平时在做的事）+ 四张作品卡 + 数据统计 |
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
├── index01.html        二级页面
├── index02.html        二级页面
├── index03.html        二级页面
├── index04.html        二级页面
├── images/             Q 版形象照、favicon
├── other/              site.css / site.js / three.min.js
├── readme.md           本文件
└── .nojekyll           GitHub Pages 静态直出
```

## 技术

- 语义化 HTML + 手写 CSS + 原生 JS，**无前端框架、无构建步骤**，双击 HTML 即可打开。
- 动效与交互：滚动渐显、导航区块高亮、数字计数、卡片 hover、明暗主题切换（记住选择）、
  平滑滚动；`other/three.min.js` 仅用于首页 hero 的几何线框与点阵装饰背景，
  WebGL 不可用或开启「减少动态效果」时自动降级，不影响内容。
- 形象照为基于本人照片生成的 Q 版卡通插画（黑发、黑色帽衫、牛仔裤），非 3D 人物形象。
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
