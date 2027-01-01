---
title: 发布应用
description: 只需添加一份 Markdown，即可发布新的应用介绍。
---

# 添加一款新应用

这个站点不需要登录后台。软件卡片、搜索内容、分类与标签都来自 `docs/apps/` 目录下 Markdown 文件的资料。维护时复制模板、填写内容、添加截图即可。

## 1. 复制公共模板

把 `docs/templates/app-template.md` 复制到 `docs/apps/my-app.md`。文件名建议使用小写英文和短横线，例如 `my-favorite-app.md`，发布后的地址就是 `/apps/my-favorite-app`。

[打开公共模板](/templates/app-template)

模板目录不属于应用列表，只有放进 `docs/apps/` 的文章会自动加入应用导航。模板若有 `layout: doc`，复制后删除该字段，让应用详情布局接管。保存后，本地开发页面会更新；线上站点需要重新构建和部署。

## 2. 填写文章资料

文章最上方两个 `---` 之间是 frontmatter。字符串包含冒号或特殊符号时，建议使用引号。

```yaml
---
title: 我的应用
description: 一句简洁介绍，说明这款工具的实际用途。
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

| 字段 | 用途 |
| --- | --- |
| `title`、`description` | 卡片标题与摘要，也帮助用户判断是否需要它 |
| `icon` | 内置标识（如 `vscode`）、站内图片路径或 HTTP(S) 图片地址，缺失时显示产品名首字 |
| `category` | 应用分类，可复用现有名称或填写新分类，自动加入导航与筛选 |
| `tags` | 文章标签数组，自动用于筛选与标签词云 |
| `platforms` | 支持平台数组，例如 Windows、macOS、Linux、Web；新增平台会自动加入筛选 |
| `license` | 免费、开源或免费增值，具体限制在正文说明 |
| `date` | 文章日期，使用 `YYYY-MM-DD` 并加引号 |
| `version` | 介绍的版本；不跟踪版本时可写“官方稳定版” |
| `official` | 独立官方网站入口的完整 HTTP(S) 地址，可暂时留空 |
| `downloads` | 下载渠道数组，当前使用夸克网盘；配置方式见下文 |
| `download` | 兼容旧文章的下载地址；未配置 `downloads` 时使用 |
| `featured` | 是否作为推荐内容 |
| `featuredOrder`、`featuredLabel` | 可选，推荐排序及推荐说明，例如“编辑精选” |
| `cover`、`accent` | 卡片封面路径及主题色，封面缺失或加载失败时显示默认封面 |

`category`、`platforms` 和 `tags` 都从文章资料聚合，无需改动导航或筛选组件。例如 `category: 阅读学习`、`platforms: [Android, iOS]` 会自动增加对应选项，`tags` 中的新标签也会进入词云。建议使用少量清晰且一致的名称，避免同一个意思出现“效率工具”“效率类”“高效工具”等多种写法。

### 下载渠道

`downloads` 是可扩展的下载渠道数组。当前预设只有夸克网盘：填写 `channel: quark` 后会自动使用“夸克网盘”名称和 `/images/icons/kuake.png` 内置图标，对应文件为 `docs/public/images/icons/kuake.png`，无需重复填写 `name` 与 `icon`。尚未拿到真实分享地址时保持 `url: ''`，详情页会显示“待补充”，获取到链接后再填写。

| 渠道字段 | 用途 |
| --- | --- |
| `channel` | 渠道标识，当前使用 `quark`；未来可填写其他渠道标识 |
| `url` | 真实的完整 HTTP(S) 下载链接；空值或示例地址显示待补充 |
| `code` | 可选提取码，有实际提取码时再添加，支持一键复制 |
| `name` | 可选显示名称；新增自定义渠道时填写渠道名称 |
| `icon` | 可选图标，支持站内图片路径或 HTTP(S) 图片地址；夸克使用内置图标 |

未来增加渠道时，在同一数组追加一项并填写 `channel`、`name`、`url` 和可选 `icon` 即可，无需改动详情页组件。不要把未知地址或示例地址当作可用下载链接。

旧文章可继续使用 `download` 与 `official`。显式 `downloads` 优先，包括空数组与空链接，因此待补充的夸克渠道不会自动变成官网下载按钮；只有未配置 `downloads` 时，才先使用 `download`，再回退到 `official`。`official` 仍独立显示为官方网站入口。

## 3. 放入封面与截图

把静态图片放到 `docs/public/images/` 下。访问地址不包含 `docs/public`，例如文件 `docs/public/images/my-app.png` 对应 `/images/my-app.png`。

应用图标可放到 `docs/public/images/icons/my.png`，再设置 `icon: /images/icons/my.png`；也可以使用内置的 `vscode` 等标识或完整 HTTP(S) 图片地址。图标未填写或加载失败时，会显示产品名首字；封面也有默认回退，可以先完成文字，稍后再补充图片。

正文中可以使用普通 Markdown 图片，也可以使用提供的截图组件：

```vue
<AppScreenshot
  src="/images/my-app.png"
  alt="应用的主界面，展示左侧目录和右侧编辑区"
  caption="软件主界面"
/>
```

使用真实截图时，请标注对应版本。已有示例截图是界面示意，替换后可同步修改说明。

## 4. 编写正文和交互演示

模板包含核心功能、适合谁、使用建议与下载说明。正文可以像普通 VitePress 文档一样添加列表、表格、提示框和代码块。

需要直接展示已有 HTML 时，使用 [HTML 嵌入组件](/guide/html-embed)。完整页面会在独立区域中运行，便于保留原有样式与交互。项目已提供 `docs/public/demos/sample.html` 文本统计工具，复制下面的组件即可引用：

```vue
<HtmlEmbed src="/demos/sample.html" title="文本小助手 · 独立 HTML 文件" :height="380" />
```

## 5. 预览和发布

```sh
npm run docs:dev
```

开发服务仅在本机 `127.0.0.1` 运行，默认端口为 `5173`，以终端显示的完整地址为准。检查首页卡片、分类筛选、标签与文章详情，确认链接和图片有效。正式发布前执行：

```sh
npm run check
npm run docs:build
npm run docs:preview
```

将构建产物 `docs/.vitepress/dist/` 部署到支持静态网站的服务即可。站点无需数据库，也没有用户注册或登录流程。

### 部署到子路径

部署到域名根目录时无需额外设置。如果部署在 GitHub Pages 的仓库路径，例如 `https://username.github.io/AppHub/`，构建前通过环境变量指定前缀。PowerShell 示例：

```powershell
$env:VITEPRESS_BASE = '/AppHub/'
npm run docs:build
npm run docs:preview
```

CI 同样设置 `VITEPRESS_BASE=/AppHub/`。修改后要重新构建。内置组件的站点资源地址会处理前缀，直接嵌入的 HTML 内部路径不会自动改写，详见 [HTML 嵌入组件](/guide/html-embed)。
