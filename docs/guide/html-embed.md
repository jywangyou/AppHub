---
title: HTML 嵌入组件
description: 直接把已有 HTML 放进文章，展示完整的软件界面与交互。
---

# 直接渲染你的 HTML

把完整 HTML 放进 `html preview` 代码块，就能直接在文章中展示界面与交互。底层使用全站可用的 `HtmlEmbed` 组件，在独立 iframe 中运行页面。

## 推荐：直接粘贴 HTML 代码块

在 Markdown 中写 `html preview`，可选 `title` 设置标题、`height` 设置高度。把自己的完整 HTML 粘贴进去即可，不需要 `<script setup>` 或 JavaScript 字符串转义。`style`、`script`、反引号与模板字符串都可以原样保留。

````md
```html preview title="我的软件演示" height=280
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: system-ui; padding: 32px; background: #f2f7f2; color: #244f3e; }
    button { padding: 12px 20px; border: 0; border-radius: 8px; background: #43856b; color: white; cursor: pointer; }
  </style>
</head>
<body>
  <h2>我的软件演示</h2>
  <p>完整 HTML，直接放进 Markdown。</p>
  <button onclick="this.textContent='运行成功 ✓'">点击试试看</button>
</body>
</html>
```
````

下面就是直接粘贴的效果，可以点击按钮验证脚本交互：

```html preview title="直接粘贴 HTML · 可以操作" height=280
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 280px; display: grid; place-items: center; background: #f4f7ef; color: #36523b; font-family: system-ui, sans-serif; }
    main { padding: 24px; text-align: center; }
    h2 { margin: 0 0 10px; font-size: 24px; }
    p { margin: 0 0 20px; color: #819078; font-size: 13px; }
    button { border: 0; border-radius: 9px; padding: 11px 21px; background: #638753; color: white; cursor: pointer; font: inherit; font-size: 13px; }
  </style>
</head>
<body>
  <main>
    <h2>贴进来，就是一个小应用。</h2>
    <p>HTML、CSS、JavaScript 保持原样，也能拥有自己的舞台。</p>
    <button type="button">点击试试看 ↗</button>
  </main>
  <script>
    let clicks = 0;
    const button = document.querySelector('button');
    button.addEventListener('click', () => {
      clicks += 1;
      button.textContent = `已成功点击 ${clicks} 次 ✓`;
    });
  </script>
</body>
</html>
```

代码块内容会作为 HTML 源码传给组件，自动隔离样式。没有 `preview` 的普通 `html` 代码块仍然只展示源码。若 HTML 使用了本地图片或外部脚本，请留意文末的资源路径说明。

## 高级用法一：传入 HTML 字符串

需要在 Vue 中动态生成 HTML 时，可以添加 `<script setup>`，用字符串保存 HTML，再把它传给 `code`。下面的示例可以直接运行：

```vue
<script setup>
const demoHtml = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: system-ui; padding: 32px; background: #f2f7f2; color: #244f3e; }
    button { padding: 12px 20px; border: 0; border-radius: 8px; background: #43856b; color: white; cursor: pointer; }
  <\/style>
</head>
<body>
  <h2>我的软件演示</h2>
  <p>这里可以放入现成的 HTML、CSS 和页面交互。</p>
  <button onclick="this.textContent='运行成功 ✓'">点击试试看</button>
</body>
</html>`
</script>

<HtmlEmbed :code="demoHtml" title="我的软件演示" :height="280" />
```

<HtmlEmbed :code="demoHtml" title="可以操作的 HTML 演示" :height="280" />

HTML 字符串使用 JavaScript 模板字符串。粘贴内容若包含反引号或 `${...}`，需要进行 JavaScript 转义。字符串中 HTML 的 `style`、`script` 和 `pre` 结束标签分别写成 `<\/style>`、`<\/script>` 和 `<\/pre>`，避免 Markdown 提前结束外层的脚本区块；JavaScript 运行后会还原为正常 HTML。上面的样式结束标签已作处理，可以直接复制。完整项目更适合使用下面的静态文件方式。

## 高级用法二：引用独立 HTML 文件

项目提供了一份无需依赖的文本统计工具，位于 `docs/public/demos/sample.html`。在文章中写：

```vue
<HtmlEmbed
  src="/demos/sample.html"
  title="文本小助手 · 独立 HTML 文件"
  :height="380"
/>
```

<HtmlEmbed src="/demos/sample.html" title="文本小助手 · 独立 HTML 文件" :height="380" />

试着输入文字，字数、词数和行数会实时更新。复制功能会在浏览器允许时写入剪贴板；如果嵌入环境限制了自动复制，会选中文字并提示手动复制。你可以直接替换这份 HTML，或在同一目录新增自己的文件。

这种方式适合包含较多 CSS、脚本或已有完整页面的情况，也避免在 Markdown 中处理模板字符串转义。如果同时设置 `code` 和 `src`，请只保留实际使用的一项，让来源更清楚。

## 组件参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `code` | 字符串 | 要渲染的 HTML 源码，可包含 CSS 和 JavaScript |
| `src` | 字符串 | HTML 文件的访问路径，例如 `/demos/sample.html` |
| `title` | 字符串 | 演示标题，同时用于 iframe 的无障碍说明 |
| `height` | 数字或字符串 | 数字按像素处理，例如 `:height="420"`，也接受 CSS 长度字符串 |

## 静态资源和运行环境

图片、样式及脚本也可以放进 `docs/public/`。根路径部署时可写 `/demos/assets/app.css`；如果通过 `VITEPRESS_BASE=/AppHub/` 部署到子目录，嵌入 HTML 内部的路径应写为 `/AppHub/demos/assets/app.css` 或完整 URL。HTML 内部路径不会自动应用 VitePress 的 `base`。使用 `code` 时，不要依赖文章地址来解析相对路径；引用独立 HTML 文件时，建议使用 `./assets/app.css` 这样的相对路径，保持它与相关资源的路径关系。外部依赖需要使用可访问的完整地址，并注意资源本身的跨域要求。

演示区域采用 sandbox iframe，允许脚本、表单、弹出窗口和下载，但不提供同源权限。HTML 样式不会影响文章页面。依赖父页面 DOM、顶层跳转、浏览器本地存储或特定账户状态的页面，可能需要调整才能在此环境工作。建议仅嵌入你了解来源并愿意发布的内容。

如果你的文件包含软件的下载按钮，可在 HTML 内保留展示，同时在文章 frontmatter 的 `download` 中填写正式官方入口，让读者始终能从文章信息区找到下载位置。

<script setup>
const demoHtml = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 280px; display: grid; place-items: center; background: #f1f6ee; color: #244f3e; font-family: system-ui, sans-serif; }
    main { padding: 24px; text-align: center; }
    h2 { margin: 0 0 10px; font-size: 24px; }
    p { margin: 0 0 20px; color: #708373; font-size: 14px; }
    button { padding: 11px 20px; border: 0; border-radius: 9px; background: #43856b; color: #fff; cursor: pointer; font: inherit; font-size: 14px; }
  <\/style>
</head>
<body>
  <main>
    <h2>一点代码，变成可用的界面。</h2>
    <p>这块区域由文章中的 HTML 实时渲染。</p>
    <button onclick="this.textContent='运行成功 ✓'">点击试试看 ↗</button>
  </main>
</body>
</html>`
</script>
