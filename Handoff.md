# Handoff.md · 交接文档

## 交付概览

| 项 | 值 |
|---|---|
| 名称 | 白名睿个人简历 + 作品集（《新媒体交互设计》作业五） |
| 线上 | <https://bai1971.github.io/assignment5/> |
| 仓库 | `BAI1971/assignment5`，main 分支根目录（GitHub Pages） |
| 形态 | 纯静态 HTML/CSS/JS，无框架、无构建、无后端、无数据库 |
| 数据源 | `info.md`（简历与作品清单） |
| 文档 | `readme.md` + `Brief.md` / `PRD.md` / `Plan.md` / `Design.md` / `Skills.md` / `Agent.md` / `Handoff.md`（共 8 份） |

## 目录树

```
assignment5/
├── index.html            首页：简历 + 4 张作品卡 + 技能墙 + 联系区 + 数据条
├── index01.html          作品 01 名睿手记 · 个人博客（作业 2）
├── index02.html          作品 02 涵化效果 · 知识交互页（作业 3）
├── index03.html          作品 03 无人生还 · 悬疑主题演示（作业 4）
├── index04.html          作品 04 openGym 白师定制版（期末项目）
├── images/
│   ├── q-avatar.png      Q 版形象照（600×822）
│   ├── favicon.svg
│   └── work-01..04.jpg   四个作品的真实页面截图（800×500，卡片缩略图）
├── other/
│   ├── site.css          全站样式与 CSS 变量、响应式、动效降级
│   ├── site.js           主题、渐显、导航高亮、进度条、计数、氛围音、three.js 装饰
│   ├── avatar3d.js       3D 角色建模、灯光、拖拽旋转、挥手、跳跃、捏脸变形
│   └── three.min.js      three.js r160（本地，无运行时 CDN 依赖）
├── info.md               简历与作品数据源
├── readme.md             项目说明
├── Brief.md              任务书
├── PRD.md                产品需求
├── Plan.md               实施计划与决策记录
├── Design.md             视觉与交互设计
├── Skills.md             用到的能力与工具
├── Agent.md              行为准则与指挥 AI 的过程
├── Handoff.md            本文件
└── .nojekyll             GitHub Pages 静态直出
```

## 本地预览

```sh
cd assignment5
python -m http.server 8080
# http://localhost:8080/
```

也可以直接双击 `index.html`；无 JS 时内容仍完整可见。

## 怎么改内容

1. **改简历 / 数字 / 作品链接** → 先改 `info.md`，再同步 `index.html` 的文案与数据条。
2. **改二级页** → 改 `_work/gen_assignment5.py` 里的数据与模板，重新运行生成四个页面；
   不要手改单个 `index0N.html`，否则下次生成会被覆盖。
3. **改样式 / 交互** → `other/site.css` / `other/site.js`；改完跑一次回归。
4. **换形象照** → 替换 `images/q-avatar.png`，保持竖向比例与透明/浅色背景一致。
5. **改文档** → 直接编辑对应 md；注意 `PRD.md` 的验收项与 `Plan.md` 的决策表要跟着更新。

## 回归测试

```sh
# 本地（需先起 http 服务）
python _work/a5_local_test.py

# 线上同一套断言
A5_URL='https://bai1971.github.io/assignment5/' python _work/a5_local_test.py
```

共 41 项：首页与 4 个二级页、静态资源、three.js 初始化、渐显 / 导航高亮 / 计数、
主题记忆、390px 手机无溢出、无 JS 降级、外链 href、无控制台异常。
截图输出在 `_work/shots_a5/`（本地）与 `_work/shots_a5_live/`（线上），供目视核对。

## 部署流程

```sh
# 1) 首次：建仓 + 开启 Pages
GH_TOKEN=... python _work/deploy_a5.py

# 2) 推送/更新全部文件
GH_TOKEN=... REPO=assignment5 ROOT=assignment5 MESSAGE="..." python _work/push_all.py
```

- 凭据通过 `git credential fill` 从本机凭据管理器取，**不要写进命令、脚本或文档**。
- 提交走 GitHub Git Data API 逐文件同步；`.nojekyll` 保证下划线路径不被 Jekyll 处理。
- Pages 构建后 CDN 可能有 1~2 分钟缓存，个别资源短暂 404，加 `?v=2` 绕过复核即可。
- 部署后用 `api.github.com/repos/BAI1971/assignment5/pages/builds/latest` 查构建状态，再跑线上回归。

## 状态与数据

- 无后端、无数据库；唯一浏览器端状态是主题偏好 `localStorage['a5-theme']`（`light` / `dark`）。
- openGym 用户版的账号数据、饮食记录、VBT 明细**都不在本站**，各存在各自实例里，互不相通。
- 本站不加载外部字体、不请求外部 API；`three.min.js` 已本地化。

## 已知边界与风险

| 项 | 说明 |
|---|---|
| 文档数量 | 任务图正文 8 份、目录树只画 5 份；本交付按 **8 份全写** |
| 版权 | Gym visual 动作库媒体仅授权在 openGym 自托管实例内使用，本站只放文字与外链；上游代码遵循 AGPL-3.0 |
| 隐私 | 隐私稿 / 学年论文不放全文；学号等基本信息因简历题目本身需要而公开 |
| 作品 04 用户版 | 需带 `?sharecode=IHAQ4CZMB2`；沙箱数据随重新部署可能重置，长期用请应用内导出备份 |
| AI 饮食配置 | 密钥只存浏览器本地、不跟账号同步，换设备需重填；站外服务由用户自行配置 |
| 模型 / 工具 | 任务书建议 deepseek v4.1 flash；本次由 WorkBuddy 会话执行，详见 `Brief.md`，未冒用 |

## 课堂汇报要点（17~18 周）

1. **先讲判断**：为什么 openGym 不整体当作业交，而作为第 4 个代表作——扣题 + 覆盖 React/Node 技术栈。
2. **再走站点**：首页简历三块（舞台赛场 / 组织社团 / 平时在做的事）→ 数据条 → 4 张作品卡 → 点开任一二级页看「做法 / 亮点 / 作品信息 / 外链」。
3. **演示交互**：明暗主题、滚动渐显、数字计数、3D 角色拖拽旋转 / 点击挥手 / 双击跳跃 / 鼠标视线跟随、three.js 背景视差，顺带说明无 JS / 减少动态效果的降级设计。
4. **讲过程**：`Brief → PRD → Plan → Design → Skills → Agent → Handoff` 这条文档链，重点讲 `Agent.md` 的真实指令链与 `Plan.md` 的决策 / 踩坑记录。
5. **压轴 openGym**：AI 饮食、训练内每组测速、VBT、用户版部署——演示版链接兜底，用户版展示完整功能。
6. **如实收尾**：版权边界、AI 设置不同步、文档数量矛盾的处理，不夸大。

## 接手前检查

- [ ] 线上地址可打开、手机实机复核一次
- [ ] 4 个作品外链仍可访问（尤其用户版需带 sharecode）
- [ ] 汇报讲稿 / 演示顺序确定
- [ ] 若需交打包材料，直接导出本目录即可，无需构建
