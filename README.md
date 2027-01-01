# 应用集 · AppHub

使用 **VitePress + Vue 3 + TypeScript** 构建的中文应用导航站。首页参考软件资讯站的焦点推荐、应用卡片和侧栏结构，每款软件对应一篇 Markdown 文章。内容在构建时聚合，无需数据库、管理后台或本站账户。

## 本地运行

建议使用 Node.js 20.19+ 或 Node.js 22 LTS，并安装 npm。首次运行：

```sh
npm install
npm run dev
```

开发服务仅监听本机 `127.0.0.1`，默认地址为 `http://127.0.0.1:5173/`；端口被占用时，以终端显示的地址为准。修改 Markdown、组件或样式后，可以在开发预览中看到更新。

```sh
npm run check    # Vue / TypeScript 类型检查
npm run build    # 构建静态站点
npm run preview  # 预览上一次构建结果
```

文档中使用的 `docs:dev`、`docs:build`、`docs:preview` 是对应命令的别名。生产构建结果位于 `docs/.vitepress/dist/`。

项目采用 VitePress 1.6.4 稳定版，通过 `overrides` 将 Vite 固定到 6.4.6，兼容覆盖并修复旧开发依赖中的已知漏洞；类型检查使用 vue-tsc 3.4.5。当前组合已通过类型检查、生产构建和开发服务验证。更新依赖时，请保留覆盖设置并重新运行这些检查。

`docs/.vitepress/plugins/catalog-reload.ts` 补充了当前版本组合下的文章变更监听，新增、修改或删除 `docs/apps/` 中的 Markdown 后会刷新应用列表及其分类、标签和搜索数据，无需重启开发服务。

## 已有功能

- 每 5 秒自动切换的焦点推荐、精选专题、应用卡片和响应式侧栏；轮播悬停或聚焦时暂停，可用两侧箭头、指示点与触屏轻扫切换。
- 按分类、平台和标签发现软件，并通过搜索快速定位内容。
- 彩色标签词云与独立标签页面，随文章的 frontmatter 自动聚合，同名标签在各处保持相同配色。
- 应用列表首屏展示 9 项，滚动到底部自动追加下一批，封面使用图片懒加载。筛选或排序后重新开始展示；浏览器不支持滚动监听时提供手动继续入口。
- 柔和浮层式平台与排序选择器，以及带阅读进度环、百分比和柔光心跳动画的全站返回顶部按钮。
- 软件详情页、功能介绍、截图放大及可扩展下载渠道；当前预设夸克网盘，支持待补充状态与可选提取码复制。
- 本地收藏与深浅主题切换，切换时以点击位置为圆心进行圆形扩散；收藏保存在当前浏览器，不需要登录，也不会跨设备同步。
- `HtmlEmbed` 组件，可直接展示现成 HTML 页面和交互演示。
- 公共 Markdown 模板与发布指南，适合持续维护静态内容。

主题使用粉色 `#e88dae` 与蓝色 `#8fabf5`，搭配同色系的浅色底与深色文字，参考 [Catime](https://vladelaina.github.io/Catime/index.html) 的浅色背景、进度环返回顶部与卡片抬升交互。全站颜色变量在 `docs/.vitepress/theme/style.css`；标签与卡片的稳定配色由 `docs/.vitepress/theme/composables/colors.ts` 的 `COLORS` 管理。修改这两处即可定制主题，无需逐篇改文章。

## 目录结构

```text
AppHub/
├─ docs/
│  ├─ .vitepress/
│  │  ├─ config.ts             # 站点标题、语言、base 等配置
│  │  └─ theme/                # 自定义主题、组件、内容聚合与样式
│  ├─ apps/                    # 每个 Markdown 文件就是一款应用
│  ├─ guide/
│  │  ├─ publishing.md         # 新文章发布说明
│  │  └─ html-embed.md         # HTML 组件说明与可运行示例
│  ├─ templates/
│  │  └─ app-template.md       # 公共文章模板，不计入应用列表
│  ├─ public/
│  │  ├─ images/apps/          # 应用卡片封面
│  │  ├─ images/icons/         # 应用图标
│  │  ├─ images/screenshots/   # 文章内软件界面示意
│  │  └─ demos/
│  │     └─ sample.html        # 可直接使用的文本统计工具示例
│  ├─ index.md                # 首页
│  ├─ explore.md              # 应用发现页
│  ├─ collections.md          # 专题页
│  ├─ tags.md                 # 标签页
│  ├─ favorites.md            # 本地收藏页
│  └─ about.md                # 关于站点
├─ package.json
└─ README.md
```

`docs/public/demos/sample.html` 是已提供的独立 HTML 示例，可继续在该目录放置自己的 HTML 和依赖文件。部署产物中的路径不包含 `docs/public`。

## 只加 Markdown，发布一款新软件

1. 将 `docs/templates/app-template.md` 复制为 `docs/apps/my-app.md`，文件名建议使用小写英文与短横线。
2. 修改文件顶部的 frontmatter，填写真实标题、标签、平台、官网与下载渠道；尚未取得的地址保持为空。模板若含 `layout: doc`，复制后删除这一行，让应用详情布局接管。
3. 替换正文、封面和截图。暂时没有自己的图片时，可以沿用模板中的示例图片路径。
4. 本地检查首页、标签页及详情页，再运行 `npm run check` 和 `npm run build`。
5. 重新部署构建结果。线上静态站点不会自动读取你电脑里尚未发布的文件。

只有 `docs/apps/` 下的应用文章参与自动聚合，`docs/templates/` 与指南不会进入应用卡片列表。每次保存或重新构建时，文章资料会用于生成应用列表、分类、标签及搜索内容，无需手动维护导航数据。

```yaml
---
title: 我的应用
description: 一句话说清这款工具能解决什么问题。
icon: vscode
category: 效率工具
tags: [效率, 开源, 跨平台]
platforms: [Windows, macOS, Linux]
license: 开源
date: '2026-12-30'
version: 官方稳定版
official: ''
download: ''
downloads:
  - channel: quark
    url: ''
featured: false
cover: /images/apps/my-app.svg
accent: '#43856b'
---
```

`category` 可使用已有分类，也可直接填写“阅读学习”等新分类；新分类会自动加入导航与筛选。`tags` 和 `platforms` 为数组，新增平台也会自动加入对应筛选，无需修改组件。建议保持分类、平台与标签的命名一致。`featured: true` 用于推荐内容，可补充 `featuredOrder` 数字排序和 `featuredLabel` 推荐短语。

下载渠道读取 `downloads` 数组。当前预设只有夸克网盘，`channel: quark` 会自动使用“夸克网盘”名称和 `/images/icons/kuake.png` 内置图标（文件位于 `docs/public/images/icons/kuake.png`）。`url: ''` 表示链接待补充，有真实分享链接时再填写完整 HTTP(S) 地址；`code` 为可选提取码。未来增加渠道，可在数组中追加项并设置 `channel`、`name`、`url` 与可选 `icon`，图标支持站内路径或 HTTP(S) 图片地址。

旧文章的 `download` 和 `official` 仍然兼容：显式配置 `downloads` 时优先使用该数组，包括空数组与空链接；未配置时先使用 `download`，再回退到 `official`。`official` 始终用于独立的官方网站入口。当前各应用的夸克分享链接尚待补充，保留的真实官网与旧下载地址不会被覆盖。

`icon` 支持内置标识（如 `vscode`）、站内图片路径（如 `/images/icons/my.png`）和 HTTP(S) 图片地址。自己的图标可放入 `docs/public/images/icons/`。图标缺失或加载失败时会自动显示产品名首字；`cover` 缺失或不可用时也有默认封面，因此新增文章可以先不准备图片。

公共模板在开发站点的 `/templates/app-template` 可预览，详细说明在 `/guide/publishing`。

## 软件截图与封面

项目包含 Raycast、Visual Studio Code、Figma、Obsidian、Notion、IINA、LocalSend、Everything、ShareX、Flow Launcher、PotPlayer、Snipaste 共 **12 篇示例文章**。文章日期和推荐顺序用于演示站点效果，不代表软件官方发布时间或热度排名。

`docs/public/images/` 中的应用界面为制作的 **SVG 示意图**，文章中已作说明。正式使用时，请换成你自己获取并有权使用的真实截图，修改对应 `cover` 和截图 `src`：

```vue
<AppScreenshot
  src="/images/screenshots/my-app.png"
  alt="软件主界面，左侧为文件目录，右侧为编辑区域"
  caption="My App 主界面，版本 1.0"
/>
```

`AppScreenshot` 提供点击放大。图片文件放到 `docs/public/images/screenshots/my-app.png`，使用时省略 `docs/public`。替换为真实界面后，请同步修改截图说明与软件版本。

## 直接渲染 HTML

最方便的方式是把完整 HTML 直接粘进 Markdown 的 `html preview` 代码块。无需编写 Vue 脚本或转义 HTML，页面的 CSS 和 JavaScript 会在独立区域内运行：

````md
```html preview title="我的软件演示" height=320
<!doctype html>
<html lang="zh-CN">
<body>
  <h2>我的应用演示</h2>
  <button onclick="this.textContent='运行成功 ✓'">点击试试</button>
</body>
</html>
```
````

`title` 和 `height` 分别设置演示标题与高度。普通 `html` 代码块不加 `preview` 时仍然展示源码。公共模板已使用此语法。

底层 `HtmlEmbed` 组件已全站注册，无需在每篇文章里导入。需要动态生成内容或引用独立文件时，也可以使用下面两种高级方式：

### 方式一：传入 HTML 字符串

在 Markdown 中添加：

```vue
<script setup>
const demoHtml = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: system-ui; padding: 24px; color: #244f3e; }
    button { padding: 10px 18px; cursor: pointer; }
  <\/style>
</head>
<body>
  <h2>我的应用演示</h2>
  <button onclick="this.textContent='运行成功 ✓'">点击试试</button>
</body>
</html>`
</script>

<HtmlEmbed :code="demoHtml" title="我的应用演示" :height="320" />
```

直接替换 `demoHtml` 即可。代码中的反引号和 `${...}` 需要按 JavaScript 字符串规则转义。字符串中的 HTML `style`、`script`、`pre` 结束标签分别写成 `<\/style>`、`<\/script>`、`<\/pre>`，避免 Markdown 提前结束外层脚本；JavaScript 运行后会还原为正常 HTML。上面的样式结束标签已作处理。已有完整 HTML 页面时，优先使用下面的静态文件 `src` 方式，省去这些转义。

### 方式二：引用完整 HTML 文件

项目已包含 `docs/public/demos/sample.html` 文本统计工具，可直接引用：

```vue
<HtmlEmbed src="/demos/sample.html" title="文本小助手 · 独立 HTML 文件" :height="380" />
```

它包含实时字数、词数和行数统计，以及清空与复制操作。把自己的页面保存到同一目录后，修改 `src` 即可展示。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | 完整 HTML 源码，通过 iframe `srcdoc` 渲染 |
| `src` | `string` | 现有 HTML 页面地址 |
| `title` | `string` | 演示标题与 iframe 无障碍说明 |
| `height` | 数字或字符串 | 预览高度，数字按像素处理，也接受 CSS 长度字符串 |

建议 `code` 与 `src` 二选一；同时传入时优先使用 `code`。组件提供源代码查看、重新加载和新窗口预览。

演示使用 sandbox iframe，允许脚本、表单、弹出窗口和下载，但不授予 `allow-same-origin`。HTML 样式与文章页面隔离；依赖父页面 DOM、同源存储或登录状态的代码可能需要调整。请嵌入自己了解来源、愿意公开发布的 HTML。嵌入 HTML 内部的资源路径由浏览器解析，不会经过 VitePress 的 Markdown 路径转换。

使用 `code` 时，资源写为完整 URL 或含部署前缀的根路径；使用 `src` 时，建议把依赖放在 HTML 旁边并使用 `./assets/app.css` 这样的相对路径。可运行示例见 `/guide/html-embed`。

## 部署为静态网站

构建命令为 `npm run build`，发布目录为 **`docs/.vitepress/dist`**。这个目录包含可直接托管的 HTML、CSS、JavaScript 和静态图片，不需要启动 Node.js 后端。不要把 `docs/` 源码目录直接当成构建产物上传。

| 服务 | 基础设置 |
| --- | --- |
| Netlify | 从 Git 仓库创建站点；Build command 填 `npm run build`，Publish directory 填 `docs/.vitepress/dist` |
| Vercel | 导入仓库；Build Command 填 `npm run build`，Output Directory 填 `docs/.vitepress/dist`；必要时将框架预设设为 Other |
| GitHub Pages | 仓库 Settings → Pages 选择 GitHub Actions；工作流安装依赖并构建，将 `docs/.vitepress/dist` 上传为 Pages artifact，再使用 `actions/deploy-pages` 部署 |
| 自有静态服务器 | 将 `docs/.vitepress/dist` 中的文件复制到站点目录，并支持 HTML 页面访问 |

GitHub Pages 工作流需要 `pages: write` 和 `id-token: write` 等部署权限；可从 VitePress 官方部署文档的 Pages 示例开始配置。若项目已有 `package-lock.json`，CI 可使用 `npm ci` 安装锁定依赖。

### 根域名与子路径的 base

发布到 `https://example.com/` 或自定义域名根路径时，`base` 默认为 `/`，不需要额外配置。发布到 `https://username.github.io/AppHub/` 时，通过 `VITEPRESS_BASE` 环境变量设置子路径。在 PowerShell 中：

```powershell
$env:VITEPRESS_BASE = '/AppHub/'
npm run build
npm run preview
```

CI 中也设置环境变量 `VITEPRESS_BASE=/AppHub/`。前后两个斜线都需要保留，仓库名区分大小写。修改 `base` 后重新构建，分别检查首页、应用详情、封面、截图和 HTML 演示。需要恢复根路径时，把环境变量改为 `/` 并重新构建。模板中的站内 Markdown 链接与内置组件资源地址会处理站点前缀；自定义 HTML、CSS 内写死的 URL 和 HTML 演示自身的资源地址需要对应部署路径。

例如，嵌入 HTML 内部的 `/images/logo.png` 在子路径部署时需要改成 `/AppHub/images/logo.png`，或使用完整 HTTPS 地址。独立 HTML 文件的内部依赖使用相对路径，通常更方便迁移。新增 `head` 中的手写资源地址时，也要确认其部署前缀。

如果从根路径切换到子路径，浏览器收藏仍属于同一浏览器的本地数据，不会变成云端同步数据。

## 示例内容与下载资源

本项目提供应用介绍、官方网站链接与文章配置的下载渠道，当前预设夸克网盘，尚未填写分享地址时显示“待补充”。安装包由对应渠道提供，本站不托管安装包，也不提供第三方修改版或软件授权。软件的版本、平台兼容性、免费范围、账户要求和付费方案会变化，使用前请核对下载页面及对应官网。本站无需登录；Figma、Notion 等第三方服务自身可能需要账户。

软件名称、标识及相关商标归各自权利人所有。正式上线前，请检查文章事实、官方链接及你替换的截图使用权限，并按自己的实际推荐更新示例文案。
