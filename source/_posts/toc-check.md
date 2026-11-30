---
title: 示例文章：目录与排版
date: 2026-11-30 13:00:00
categories: [说明]
tags: [示例, 排版]
---

这是一篇示例文章，用来看主题的排版效果。删掉它不影响任何东西。

## 标题会进目录

文章里出现两个以上的二级或三级标题，页面顶部就会自动生成目录，滚动时当前小节会高亮。

### 代码

行内代码长这样 `hexo clean`，代码块长这样：

```js
const toc = document.querySelectorAll('.post-content h2, h3');
console.log(`找到 ${toc.length} 个标题`);
```

### 引用与列表

> 写下来的东西才算真的想过。

- 一
- 二
- 三

## 表格

| 项 | 说明 |
| --- | --- |
| 搜索 | 顶栏「搜索」，前端索引 |
| RSS | /atom.xml |
| 关于 | 顶栏「关于」，编辑 source/about/index.md |

## 怎么用

`npx hexo new "文章标题"` 建草稿，写完 `git push`，Actions 会自动构建并发布。
