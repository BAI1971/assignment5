# Brief.md · 任务书（作业五）

## 来源与性质

《新媒体交互设计》第 5 次作业，即**期末大作业**，来自老师在群里发布的任务图。
时间：2026 年 12 月；**17~18 周课堂汇报展示**。
性质：Vibe Coding / Wish Coding 课程收口作业——把一学期「用 AI 做东西」的过程与结果一起交出来。

## 题目

> 设计并制作自己的**个人网站**，内容为「**个人简历 + 作品集**」。

## 目标

1. 用一个网站把本人真实经历（简历）和四次课程作业 / 代表作（作品集）串起来。
2. 体现本学期讲的 Vibe Coding 方法：用自然语言指挥 AI 完成设计、开发、部署与文档。
3. 有明确的交互 / 动效，不是静态电子相册。
4. 可公开访问，能在课堂上打开演示。

## 受众与使用场景

| 受众 | 场景 | 关注点 |
|---|---|---|
| 任课老师 | 评分、17~18 周课堂 | 是否符合题目、文档是否齐全、有无交互、过程是否真实 |
| 同班同学 | 作品站互相查看 | 视觉完成度、能不能点开 |
| 自己 | 汇报演示 | 手机 / 教室投影都能看，链接稳定 |

班级作品站：<https://nwu-newmedia-2026.pages.dev/>（用于对格式、交作业；作业五为新题，收录尚未开始）。

## 交付清单

| 类别 | 要求 |
|---|---|
| 站目录 | `assignment5/`：`index.html` 首页 + `index01.html` … `index0N.html` 二级页 + `images/` + `other/` |
| 数据 | 简历信息 `info.md` + 照片；4 次 assignment 或 4 个代表作（链接） |
| 文档 | **8 份 md**：Readme / Brief / PRD / Plan / Design / Skills / Agent / Handoff |
| 部署 | GitHub Pages 或 Cloudflare，公开可访问 |
| 工具 | model: deepseek v4.1 flash；agent: workbuddy / 豆包 / codex；others: node.js + three.js + React/Vue |

> 注意：任务图正文列了 8 份文档，但目录树只画了 5 份（readme / plan / design / agent / handoff）。
> **本交付按 8 份全写**，Brief.md、PRD.md、Skills.md 一并放 `assignment5/` 根目录，不省。

## 约束（容易被扣分的点）

1. **文档比网站更重**：课程看的是「你怎么指挥 AI 干活」，8 份过程文档必须齐全且真实。
2. **交互 / 动效是明确要求**，工具里点名 three.js。
3. **一人一题（站）**：必须是本人简历 + 本人作品，不能交一个通用工具站。
4. **内容审核 / 合规**：隐私稿、学年论文、获奖证明公开前要过一遍；引用第三方素材要遵守授权。
5. **目录结构限定**：纯静态 HTML 那套（与第 2 次作业同风格），不是 SPA 工程目录。

## 工具与技术栈：要求 vs 实际采用

| 任务书条目 | 本次实际 | 说明 |
|---|---|---|
| model: deepseek v4.1 flash | 由 WorkBuddy 会话内的模型执行 | 未在 deepseek 客户端单独跑，如实记录，不冒用 |
| agent: workbuddy / 豆包 / codex | **WorkBuddy**（work 模式，可读写文件、跑命令、部署） | 全程一个 agent，过程可追溯 |
| others: node.js | 用于生成脚本、测试与服务端的 Node 运行时 | `three.min.js` 由 jsDelivr 取，构建/部署脚本为 Python + Node |
| others: three.js | **采用**，仅用于首页 hero 装饰背景 | r160 线框多面体 + 点阵，WebGL 不可用时降级 |
| others: React/Vue | **本站不采用**（用原生 HTML/CSS/JS） | 目录结构要求静态 HTML；React 用在作品 04 openGym（React 19 + Vite）里体现 |

选择理由：作业指定的是 `index.html` + `index01..0N.html` 的静态目录，硬套 React 工程反而不符合交付形态；
技术栈要求通过 three.js 装饰与作品 04 的 React/OpenGym 项目共同覆盖。

## 验收标准

- [x] `assignment5/` 目录结构符合要求
- [x] 首页含个人简历 + 4 张作品卡
- [x] 4 个二级页，各含说明、亮点、作品信息与外链
- [x] `info.md` + `images/` 形象照
- [x] 8 份 md 文档
- [x] 交互与动效（渐显、导航高亮、数字计数、主题切换、three.js 背景、卡片 hover）
- [x] 明暗主题、390px 手机适配、无 JS / 无 WebGL / 减少动态效果降级
- [x] GitHub Pages 上线：<https://bai1971.github.io/assignment5/>
- [x] 本地与线上浏览器回归通过

## 明确不做（边界）

- 不把 openGym 整体当作业五交：它是健身工具 App，无简历 / 作品集，部署渠道（带 Node 后端、需 sharecode）也不符；**改为作品集里的第 4 个代表作**。
- 不做个人 3D 形象：本人长期偏好，只用 2D Q 版卡通插画；3D 只作背景几何装饰。
- 不把 Gym visual 的动作库图片 / 视频复制进本站：仅授权在 openGym 实例内使用。
- 不虚构获奖、任职、文章数量。
