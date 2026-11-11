# ARC GCS 下载页

## 当前生效规则（2026-11-11）

- 官网平台入口仅显示 Windows、Android；macOS 按钮继续保持移除，DMG 仍作为独立发布资产准备。
- Windows / macOS 安装包版本为 `1.0.6`，Android 为 `1.0.18`；版本按平台分别维护在 `ARC_GCS_DOWNLOAD_VERSIONS`，不再假设三平台版本相同。
- Banner 的旧版号已从背景图移除，标题与按钮版本使用真实 DOM 文本，避免更新后仍显示 `v1.0.0`。
- 发布标签为 `arc-gcs-2026-11-11`，文件名、下载 URL、大小和 SHA-256 记录在 `docs/references/arc-gcs-installers-2026-11-11.json`。校验值用于维护核对，不放入公众 Release 正文。
- 新版已获确认公开发布并标记为 Latest；官网三个 Repository Variables 尚未切换，新代码尚未部署。后续更新变量并重新构建部署官网，保留旧 Release 供回滚。
- 三份文件已计算校验值；EXE 内部版本为 1.0.6，APK manifest 为 1.0.18（ARM64）。DMG 版本按提供的文件名登记，未在 macOS 安装验证。
- 下载页构建和组件测试验证两平台独立版本、macOS 按钮持续缺席及原有 FAQ 行为；上线后需核对公开资产及官网按钮实际下载地址。
- 本次验证：18 个测试文件、72 项测试通过（降低为两 worker，避免初次全并发时路由加载超时）；生产构建通过。使用新版 URL 构建的页面在 1440/768/390px 无横向溢出，中英文按钮版本及地址正确，macOS 按钮未出现。GitHub 草稿内三份资产大小和 SHA-256 与本地清单一致。截图保存在本地忽略目录 `output/releases/`，临时预览服务已关闭。
- `hero-clean-{1280,1920,2560}.webp` 来自内置 imagegen 对旧 Banner 的局部修复，提示为“仅移除白色 Download the latest ARC GCS v1.0.0 行，恢复背景，保留其他内容”；随后转换为响应式 WebP。

## 初版设计记录（历史，冲突时以上方当前规则为准）

## Concept Brief

### 当前阶段判断

已完成概念探索、三平台页面接入与安装包公开发布。路由、平台范围、安装包格式、FAQ 顺序、版本与语言范围均已由产品方确认。

### 目标用户

- 准备安装 ARC GCS 的 Windows、macOS 与 Android 用户。
- 需要确认基础配置、安装方式、离线能力与设备适配范围的作业人员。

### 核心问题

现有 ARC GCS 产品页只有暂不可用的下载按钮，无法承载多平台安装包、版本信息和安装前常见问题。用户需要一个独立、清晰且可持续补充安装包的下载入口。

### 核心概念

- **下载页**：`/downloads/arc-gcs` 下的 ARC GCS 安装资源与 FAQ 页面；不是通用下载中心。
- **平台下载项**：Windows、macOS、Android 三个彼此独立的安装入口；`.dmg` 对应 macOS，不代表 iOS、iPhone 或 iPad 客户端。
- **可用状态**：仅当对应构建环境变量包含合法的绝对 HTTP(S) URL 时启用；否则保持可见且禁用。

### MVP

1. 新增 `/downloads/arc-gcs` 路由，并继续归属顶部 ARC GCS 导航。
2. 使用产品方提供的 `首图banner.png` 生成响应式 WebP 首图。
3. 展示版本 `v1.0.0` 和 Windows、macOS、Android 三个平台入口。
4. 对应平台尚未配置合法下载 URL 时，入口保持禁用并明确显示“即将开放”。
5. 将 ARC GCS 产品页的 Hero 与客户端卡片改为站内跳转到新下载页；手册入口保持原逻辑。
6. 中英文展示 Q1–Q9，答案默认可见；原 Q9、Q10 顺延为 Q8、Q9。
7. 桌面端 FAQ 两列、移动端单列，保留现有 SiteLayout、Footer 与联系入口。

### 非目标

- 不新增顶部“下载”导航项。
- 不把安装包提交为 GitHub Pages 静态资源，不实现下载后端、统计、登录、许可管理、自动更新或系统自动检测。
- 不提供 iOS、iPhone 或 iPad 下载入口；macOS 的 `.dmg` 仅用于 Mac 电脑。
- 不改动 ARC GCS 产品能力内容、视频与手册下载逻辑。

### 关键假设

- Windows `.exe`、macOS `.dmg` 与 Android `.apk` 已发布为 GitHub Release `v1.0.0` 资产，并通过构建环境变量接入其 HTTPS 下载地址。
- FAQ 中 Windows、macOS 与 Android 的要求来自产品方确认及安装包格式。
- Banner 内文字属于视觉素材，页面仍提供真实 DOM 标题、版本与平台状态，以满足移动端可读性和无障碍需求。

### 待确认问题

无阻塞项。三份安装包已公开发布，生产构建变量已配置。

## Feature Spec

### Concept Brief 来源

以上 Concept Brief 由产品方提供的 `下载页面.docx`、首图素材和本次对话确认共同形成，是本 Feature Spec 的唯一需求输入。

### 统一语言

| 术语 | 定义 | 代码命名 | 不使用 |
| --- | --- | --- | --- |
| ARC GCS 下载页 | ARC GCS 多平台安装资源与 FAQ 的独立页面 | `ArcGcsDownloadPage` | 通用下载中心 |
| 平台下载项 | Windows、macOS、Android 中某一个独立发布入口 | `ArcGcsDownloadPlatform` | 一个通用下载地址、iOS 下载项 |
| 已开放 | 对应平台配置了合法绝对 HTTP(S) URL | `is-available` | 仅用颜色表达 |
| 即将开放 | 对应平台 URL 缺失或非法，入口可见但禁用 | `pendingStatus` | 空链接、`#` |
| 当前版本 | 页面统一展示的产品版本 `v1.0.0` | `ARC_GCS_DOWNLOAD_VERSION` | 从 Banner 图片解析版本 |

### 业务规则

| 规则 | 触发条件 | 约束与用户可见结果 |
| --- | --- | --- |
| R1 路由唯一 | 用户进入下载页 | 使用规范路径 `/downloads/arc-gcs` |
| R2 软件入口统一 | 用户点击 ARC GCS 产品页任一软件下载入口 | 站内跳转到 `/downloads/arc-gcs` |
| R3 平台顺序固定 | 下载页渲染 | Windows → macOS → Android |
| R4 平台状态独立 | 任一平台 URL 配置变化 | 只影响对应平台，不改变其他平台 |
| R5 URL 安全 | URL 缺失、空白或非 HTTP(S) | 显示禁用按钮，不生成空链接或 `#` |
| R6 版本唯一 | 下载页渲染 | 所有可见版本信息来自常量 `v1.0.0` |
| R7 FAQ 连续 | FAQ 渲染 | 共 9 项，编号 Q1–Q9，答案无需点击即可阅读 |
| R8 双语一致 | 用户切换中英文 | 结构、平台顺序与 FAQ 数量不变 |
| R9 导航归属 | 用户位于下载页 | 桌面与移动导航均将 ARC GCS 标记为当前栏目 |

### 平台配置

| 平台 | 环境变量 | 生产配置状态 |
| --- | --- | --- |
| Windows | `VITE_ARC_GCS_WINDOWS_DOWNLOAD_URL` | 已配置 |
| macOS | `VITE_ARC_GCS_MACOS_DOWNLOAD_URL` | 已配置 |
| Android | `VITE_ARC_GCS_ANDROID_DOWNLOAD_URL` | 已配置 |

环境变量只接受绝对 HTTP(S) URL。GitHub Pages 构建从同名 GitHub Actions Repository Variables 注入三项下载地址；变量未设置时对应按钮保持禁用。旧的 `VITE_ARC_GCS_DOWNLOAD_URL` 不再控制 ARC GCS 产品页软件入口，也不作为 Windows 的隐式兜底；部署环境可在确认不再使用后清理该变量。

### 用户流程

- 主流程：ARC GCS 产品页 → 点击“下载 ARC GCS” → 下载页 → 查看版本与平台状态 → 阅读 FAQ。
- 直接流程：访问 `/downloads/arc-gcs` → 查看平台与 FAQ。
- 发布更新流程：部署方上传新安装包、更新对应平台 URL 并重新构建 → 该平台按钮指向新的外部下载资产。
- 异常流程：URL 缺失或非法 → 对应入口保持禁用，其他平台不受影响。

### 领域模型影响

本功能只有静态前端页面、构建时环境配置和媒体文件，不新增后端实体、数据库、API、权限、领域事件或持久化状态。平台 URL 是三个相互独立的构建配置值，不形成需要事务一致性的聚合。

### 边界场景

- 空白、缺失、相对路径或非 HTTP(S) URL：对应平台保持禁用并输出不包含敏感值的配置错误。
- 单平台已配置：只启用该平台，其他平台保持禁用。
- 重复点击：外部普通链接，无本地提交状态；禁用按钮不会触发动作。
- 权限、并发、时区与过期：当前无账户、写入、计时或后端状态，不适用。
- 外部下载失败：由安装包托管端返回；当前页不伪造成功状态，用户可返回页面或联系支持。
- 小屏幕：Banner 作为装饰图，真实 DOM 标题、版本和状态继续可读；平台按钮自适应排列，FAQ 依次单列。
- 内容语言：仅站点当前可切换的中文、英文；法语和西班牙语归档内容不成为下载页入口。

### Acceptance Scenarios

- **A1** Given 用户点击 ARC GCS 产品页任一软件入口，When 路由变化，Then 到达 `/downloads/arc-gcs`。
- **A2** Given 三个平台 URL 均未配置，When 下载页渲染，Then 三个按钮均可见、禁用且没有平台下载链接。
- **A3** Given 仅一个平台配置合法 URL，When 下载页渲染，Then 仅该平台为可点击外链。
- **A4** Given 用户切换中文或英文，When 页面更新，Then 版本、三平台、九条 FAQ 和页面结构保持完整。
- **A5** Given 用户查看 FAQ，When 页面初次渲染，Then Q1–Q9 的问题与答案均已在 DOM 中且无需展开。
- **A6** Given 用户访问 `/downloads/arc-gcs`，When 查看顶部导航，Then ARC GCS 显示激活并具有当前栏目语义。
- **A7** Given 窄屏设备，When 页面渲染，Then 平台按钮移入 Banner 下方并自适应排列，FAQ 为单列且页面无横向溢出。
- **A8** Given 用户查看 Apple 图标入口，When 阅读平台名称，Then 显示 `macOS`，且页面不出现 iOS、iPhone 或 iPad 客户端承诺。

## Design Plan

- 页面组件：`src/pages/ArcGcsDownloadPage.tsx`。
- 专属文案：`src/i18n/arcGcsDownloadMessages.ts`，仅覆盖站点当前可切换的中文和英文。
- 平台配置：`src/config/arcGcs.ts`，集中校验三个独立 URL。
- 专属样式：`src/styles/arc-gcs-download.css`，延续 ARC GCS 的任务黑、品牌蓝、电光紫和系统白。
- 媒体：`public/media/arc-gcs/download/`，只提交从 8000×4500 PNG 生成的网页优化衍生图。
- 首图使用 `<picture>` 与 1280/1920/2560 宽度集，明确尺寸并优先加载；桌面端三个横向描边下载按钮位于 Banner 的下载区，移动端按钮进入正常文档流。
- FAQ 使用单一顺序数组与 CSS Grid，桌面两列、移动端一列，不使用折叠面板。

## 不变量台账

| 不变量 | 权威数据源 | 锁/事务 | API 投影 | 前端状态 | 回归验证 |
| --- | --- | --- | --- | --- | --- |
| 规范路由为 `/downloads/arc-gcs` | 下载页路径常量与 `App.tsx` | 不适用 | 无 API | React Router | App 路由测试 |
| 两个旧软件入口只指向下载页 | `ArcPage.tsx` | 不适用 | 无 API | 无异步状态 | `ArcPage.test.tsx` |
| 平台顺序 Windows→macOS→Android | 下载平台配置数组 | 不适用 | 无 API | 无本地状态 | 下载页组件测试 |
| 平台 URL 独立且只接受 HTTP(S) | `src/config/arcGcs.ts` | 不适用 | 无 API | 构建时只读 | 配置单测 + 页面测试 |
| 版本为 `v1.0.0` | ARC GCS 下载配置常量 | 不适用 | 无 API | 无本地状态 | 下载页组件测试 |
| FAQ 为 Q1–Q9 且默认可见 | 双语下载页文案 | 不适用 | 无 API | 无折叠状态 | 中英文组件测试 |
| 下载页归属 ARC GCS 导航 | `SiteLayout.tsx` 路径映射 | 不适用 | 无 API | 路由派生 | 布局/页面测试 |

## Test Plan

| 场景来源 | 风险类型 | 层级 | 覆盖方式 |
| --- | --- | --- | --- |
| A1、R1、R2 | 路由回归 | 组件/路由 | 断言两个产品页入口的 exact `href`，并验证新路由命中 |
| A2、A3、R4、R5 | 可用状态/边界 | 配置 + 组件 | 覆盖空白、非法协议、单平台合法与三平台互不串扰 |
| A4、R8 | 本地化 | 组件 | 中文、英文分别渲染并比较平台和 FAQ 结构 |
| A5、R7 | 内容完整性 | 组件 | 断言 9 个问题、Q1–Q9 连续且答案可见 |
| A6、R9 | 导航回归 | 组件 | 下载页 ARC GCS 链接具有激活样式和 `aria-current` |
| A7、A8 | 响应式/视觉与平台语义 | 构建 + 组件 + 人工验收 | 验证首图、三平台按钮、macOS 命名和 FAQ 在桌面/移动端的排版 |
| 全局 | 技术回归 | 自动化 | 运行 Vitest、TypeScript 与 Vite production build |

本功能无认证、API、数据库、并发写入、事务或持久化状态。
