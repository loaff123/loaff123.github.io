# Siyan Zhao

[English](https://loaff123.github.io/) · [简体中文](https://loaff123.github.io/?lang=zh) · [Project résumé](https://loaff123.github.io/resume.html) · [项目简历](https://loaff123.github.io/resume.html#zh)

One row containing `NULL` makes `COUNT(x)` return 0 and `COUNT(*)` return 1. I made a [small experiment](https://loaff123.github.io/#notes) so you can add rows and check each count yourself.

[![Siyan Zhao’s website with a wireframe trefoil knot](assets/preview.png)](https://loaff123.github.io/)

- [Open source](https://loaff123.github.io/#open-source) shows what changed in six merged patches. Toggle the NetworKit example to see what happened to three fractional weights during import.
- [Research tools](https://loaff123.github.io/?category=tools#work) include a SQL counterexample, a numerical matching problem and a join that doubles the row count. The notes model these examples locally and link to their original tests and code.
- [Business apps](https://loaff123.github.io/?category=business#work) use fictional records. Try preparing a quote, cleaning a contact list, reconciling invoices, writing an inspection report or checking stock.
- [Creative work](https://loaff123.github.io/?category=creative#work) includes a mechanical watch, a fishing village, physics experiments and games.

## Running the site

Open `index.html` in a modern browser. The site uses plain HTML, CSS and JavaScript. There is no build step. GitHub Pages serves the root of `main`. The linked projects run separately.

I keep the project descriptions and source links in `projects.js`. The interactive examples are in `notes.js`. Drag the drawing on the home page or use the arrow keys to rotate it. Press Home to reset it. The geometry is in `figure.js`.

The project images show the linked demos. The three technical illustrations are SVGs. The local Geist and Geist Mono fonts are distributed under the [SIL Open Font License](assets/fonts/geist-LICENSE.txt) with [a separate copy for Geist Mono](assets/fonts/geist-mono-LICENSE.txt). I use AI coding tools in development and testing.

## 简体中文

一张表只有一行，值为 `NULL`，这时 `COUNT(x)` 得到 0，`COUNT(*)` 得到 1。我把这个例子做成了[交互笔记](https://loaff123.github.io/?lang=zh#notes)，可以自己加几行数据看看。

- [开源贡献](https://loaff123.github.io/?lang=zh#open-source)收录了六个已经合并的修复。切换 NetworKit 的修复前后状态，可以看到三条边的小数权重在导入时发生了什么变化。
- [研究工具](https://loaff123.github.io/?lang=zh&category=tools#work)包括 SQL 反例、数值匹配和表连接检查。笔记在浏览器里模拟这些例子，并附上原始测试和代码。
- [商业应用](https://loaff123.github.io/?lang=zh&category=business#work)使用虚构数据，可以试着做报价、整理联系人、核对收款、写检查报告或查看库存。
- [创意作品](https://loaff123.github.io/?lang=zh&category=creative#work)包括机械表、海上渔村、物理实验和游戏。

直接用现代浏览器打开 `index.html` 即可，无需构建。GitHub Pages 从 `main` 分支根目录发布，链接中的项目各自独立运行。

项目介绍和源码链接在 `projects.js`，交互示例在 `notes.js`。拖动首页图形或按方向键旋转，按 Home 复位。几何绘制代码在 `figure.js`。

项目图片取自对应的演示，三张技术插图用 SVG 绘制。Geist 和 Geist Mono 字体的许可文件在 `assets/fonts`。我会在开发和测试中使用 AI 编程工具。
