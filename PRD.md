# PRD.md · 产品需求文档

## 1. 产品定义

一个**纯静态个人网站**：首页是个人简历 + 作品集索引，四个二级页各展开一个代表作。
无账号、无后端、无数据库；所有内容随 HTML 一起发布到 GitHub Pages。

- 目标用户：老师 / 同学 / 课堂汇报时的自己
- 核心任务：3 分钟内看懂「这个人做了什么」，并能一键点开任一作品
- 成功标准：链接稳定、手机与投影都能看、内容真实、动效不干扰阅读

## 2. 信息架构

```
index.html  首页
├── #hero       首屏：身份、一句话介绍、两个 CTA
├── #resume     简历：基本信息 + A 舞台赛场 / B 组织社团 / C 平时在做的事
├── #portfolio  作品集：4 张作品卡
└── footer      署名、作业链接、课程作品站
        │
        ├── index01.html  作品 01 名睿手记（作业 2）
        ├── index02.html  作品 02 涵化效果（作业 3）
        ├── index03.html  作品 03 无人生还（作业 4）
        └── index04.html  作品 04 openGym 白师定制版（期末项目）
```

二级页统一结构：返回链接 → 页头（序号 / 名称 / 一句话 / 标签）→ 做法说明 → 亮点 →
边界与如实说明 → 上一个 / 下一个导航 → 作品信息表 → 外链 → 页脚。
上一 / 下一个在首尾自动收敛（01 无「上一个」，04 无「下一个」）。

## 3. 功能需求

| 编号 | 功能 | 行为 | 实现 |
|---|---|---|---|
| FR-01 | 顶部导航 | 简历 / 作品集 / 关于锚点跳转，平滑滚动 | `site.css` + `scroll-behavior` |
| FR-02 | 当前区块高亮 | 滚动时对应导航项加 `.on` | `IntersectionObserver` |
| FR-03 | 滚动渐显 | `.reveal` 进入视口后淡入上移 | `IntersectionObserver` + CSS transition |
| FR-04 | 数字计数 | 数据条 8 / 4 / 20 / 4 进入视口时从 0 递增 | `requestAnimationFrame`，900ms |
| FR-05 | 明暗主题 | 点 ☾/☀ 切换，`localStorage` 记忆 | `data-theme` 属性 + CSS 变量 |
| FR-06 | 3D 装饰背景 | 首页 hero 线框二十面体 + 点阵，缓慢旋转、鼠标轻微视差 | `other/three.min.js` |
| FR-07 | 作品卡 | 4 张卡片，含序号、名称、一句话、标签、hover 抬升 | CSS grid + hover |
| FR-08 | 二级页导航 | 上一 / 下一个 + 回到作品集 + 回到首页 | 静态链接 |
| FR-09 | 外链跳转 | 4 个作品线上地址，`target` 安全属性 | `rel="noopener"` |
| FR-10 | 内容降级 | 无 JS 时内容仍完整可见 | `html.js-reveal` 门控 + 2.6s 兜底 |
| FR-11 | 动效降级 | `prefers-reduced-motion` 或 WebGL 不可用时不渲染 3D | CSS 媒体查询 + try/catch |

## 4. 内容需求

- 所有个人信息取自 `info.md`，与首页文案逐项对应。
- 数据条四个数字必须与 `info.md` 的「数据条」表一致。
- 每个作品页必须包含：类型、技术、发布方式、轮次（作品信息表）+ 至少一个可点外链。
- 作品 04 需给**两个**链接：GitHub Pages 演示版（永久可点、无需 sharecode）与用户版（注明需带 sharecode）。
- 作品 04 需写「边界与如实说明」：AI 密钥与照片不出设备、饮食/VBT 明细存本机不同步、Gym visual 素材授权范围。

## 5. 非功能需求

| 类别 | 要求 |
|---|---|
| 性能 | 无框架、无构建；除 three.min.js 外无外部请求；图片总量 < 400KB |
| 兼容 | Chrome / Edge / Safari 手机与桌面；ES5 语法为主的原生 JS |
| 可访问 | 语义化标签、`aria-label`、足够对比度、键盘可达、`prefers-reduced-motion` |
| 可移植 | 双击 `index.html` 即可打开；也可 `python -m http.server` 预览 |
| 分享 | 每页 title / description / favicon；无横向溢出 |
| 合规 | 不虚构数据、不复制第三方版权媒体、不公开隐私稿全文 |

## 6. 验收 / 测试矩阵

本地与线上各跑一轮浏览器回归（`_work/a5_local_test.py`），共 41 项：

- 首页与 4 个二级页均 200、标题正确、正文非空
- `other/site.css`、`site.js`、`three.min.js`、`images/q-avatar.png`、`favicon.svg` 全部可加载
- three.js 装饰初始化成功、无控制台异常
- 滚动渐显生效、导航高亮生效、数字计数到目标值
- 明暗主题切换与记忆
- 手机 390px 视口：无横向溢出、形象照可见、卡片可读
- 无 JS 降级：简历与作品集内容仍显示
- 上下导航与外链 href 正确

线上回归通过 `A5_URL=https://bai1971.github.io/assignment5/` 切换目标，同一套断言。

## 7. Out of scope（不做）

- 账号 / 登录 / 评论 / 表单提交（静态站不需要）
- CMS 或后台（内容直接写在 HTML，数据源是 `info.md`）
- 前端框架与打包构建
- 把 openGym 的媒体库、后端或 AI 能力搬进本站
- 个人 3D 形象
