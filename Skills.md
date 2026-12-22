# Skills.md · 用到的能力与工具

> 本学期的重点不是「写了多少代码」，而是「怎么指挥 AI 干活」。
> 这份记录本次真实用到的能力、各自解决什么问题、关键细节是什么。

## 能力清单

| # | 能力 | 用在哪 | 关键细节 |
|---|---|---|---|
| S1 | 需求解读 / 截图识别 | 读老师的任务图，提取交付清单与约束 | 发现正文 8 份文档 vs 目录树只画 5 份的矛盾，按 8 份全写 |
| S2 | 网页资料核对 | 班级作品站 `nwu-newmedia-2026.pages.dev` | 确认筛选器只到第 4 次作业，作业五是新题，不能含糊 |
| S3 | 图像生成（图生图） | Q 版形象照三版迭代 | 原图 6.8MB 超工具 5MB 上限 → 裁剪人物区域 + 压 JPEG 副本；每版只改指定项，其余保持不变 |
| S4 | 图像处理 | 尺寸检查、缩放、生成网站用版 | PIL 缩到 600×822，另存高清原图；不动 D 盘原图 |
| S5 | 静态站开发 | 首页 + 4 个二级页 | 语义化 HTML、手写 CSS 变量系统、原生 ES5 风格 JS，无框架无构建 |
| S6 | CSS 动效与降级 | 渐显、hover、主题、响应式 | `IntersectionObserver` + `html.js-reveal` 门控 + 打印/减少动态效果降级 |
| S7 | three.js 3D 角色与装饰 | 首页 hero | r160 几何建模 Q 版角色、舞台灯光阴影、拖拽旋转、点击挥手、双击跳跃、视线跟随；WebGL 不可用则降级为 2D 图 |
| S8 | 脚本化批量生成 | 4 个二级页 | `_work/gen_assignment5.py` 用数据 + 模板一次生成，保证结构统一、上下导航自动收敛 |
| S9 | 浏览器自动化回归 | 本地 + 线上各 41 项 | Python + Playwright 驱动本机 Edge 无头；桌面 / 390px 手机 / 无 JS / 主题 / 控制台异常 |
| S10 | 视觉核对 | 截图目视检查 | 无头截图 → 裁切放大核对数据条、手机顶部、二级页正文 |
| S11 | GitHub API 与 Pages 部署 | 建仓、开 Pages、推送 | Git Data API 逐文件提交；`.nojekyll`；凭据从 `git credential fill` 取，不明文出现在命令里 |
| S12 | 文档写作 | 8 份 md | 用真实过程写，不硬造；`Agent.md` / `Handoff.md` 的素材主要来自 openGym 改造过程 |
| S13 | 开源项目二次开发 | 作品 04 openGym | Node 直跑后端、AI 视觉接口、BMR/TDEE、纯前端 VBT 轨迹跟踪、PWA、Passkey、用户版部署 |
| S14 | 同学作品参考与择优采纳 | 作业五改版 | 从课程作品门户公开 API 拉到 24 份作业五清单，配合官方截图清单拼对照图；采纳真实作品缩略图、胶囊导航、技能墙、联系区、氛围音开关与 hover 做法浮层，不照搬会覆盖现有 3D 角色的整页拟物风格 |

## 本机工具链

| 工具 | 用途 |
|---|---|
| WorkBuddy（work 模式） | 全程 agent：读文件、写代码、跑命令、生成图片、部署 |
| Python（内置环境）+ PIL | 图像裁剪压缩、生成脚本、测试脚本 |
| Node 22 | openGym 后端 / 前端构建、Vite、Vitest |
| Playwright + 本机 Edge | 无头浏览器回归与截图（无需另装 Chromium） |
| CDP / WebSocket + 本机 Edge | 新版交互验收：媒体特性覆盖（无头默认 `reduced:true`）、模拟鼠标轨迹验 `clip-path`、分区块截图 |
| Git（PortableGit）+ `git credential` | GitHub 凭据与提交 |
| jsDelivr | 取 three.js r160 存到 `other/`，避免运行时 CDN 依赖 |

## 可复用资产

| 路径 | 作用 |
|---|---|
| `_work/gen_assignment5.py` | 重新生成 4 个二级页 |
| `_work/a5_local_test.py` | 41 项浏览器回归，`A5_URL` 环境变量可切线上（主题/氛围音两项不适用于新版首页） |
| `_work/cdp_a5_verify.py` | 桌面验收：异常、遮罩 circle↔polygon、全区块截图 |
| `_work/cdp_a5_mobile.py` | 390px 窄屏验收：无溢出、汉堡、3D 舞台 |
| `_work/cdp_a5_v2.py` | 重排版综合验收：结构、章节刻度、双向经历索引、视差、邮箱复制、reduce 环境、窄屏 |
| `_work/cdp_a5_reduced.py` | reduced-motion 下遮罩跟随 / 离开消失 / 再次进入的专项回归 |
| `_work/cdp_a5_mhero.py` | 窄屏首屏快速截图，核对标题与待机圆 |
| `_work/push_a5.py` | 经 GitHub Git Data API 同步首页与样式/脚本/缩略图/文档到 Pages |
| `_work/deploy_a5.py` | 建仓 + 开启 Pages |
| `_work/push_all.py` | 推送目录全部文件到 GitHub 仓库 |
| `.workbuddy/memory/2026-12-19.md` | 本次工作日志与决策记录 |

## 没用到的能力与原因

| 能力 | 不用原因 |
|---|---|
| React / Vue 工程化 | 作业指定静态 HTML 目录形态；React 已在作品 04（openGym，React 19 + Vite）体现 |
| Docker | 本机没有；openGym 改用 Node 直跑 |
| MediaPipe 姿态估计 | 网络不可达无法下载模型；VBT 改为纯前端 ZNCC 模板跟踪，无需模型与密钥 |
| 远程 npm 源 | 部署沙箱禁止；依赖随包 `vendor/`，启动本地展开 |

## 一句话方法

**先读清楚要求 → 盘点已有素材 → 一次只做一段并跑回归 → 用真实过程写文档 → 部署后线上再验一遍。**
工具只是手段，判断（交什么、不交什么、哪里要降级）才是这学期练的东西。
