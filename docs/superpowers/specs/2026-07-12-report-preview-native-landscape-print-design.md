# 样本检验报告横向原生打印设计

## 背景

`mc-emrtool-web` 的 `a32cb2bf` 将 `print.vue` 的 native 打印从
`canvas-editor.executePrint()` 改为“导出逐页图片后通过隐藏 iframe 调用浏览器打印”。
源项目在更早的打印配置中允许横向模板显式选择 `print.mode = native`，因此同一个
`paperDirection = horizontal` 既可以按横向整页打印，也可以继续使用 A4 纵向上半页小册子。

目标项目的 `/ybjy` 单样本报告预览不会调用 `templatePrint/usePrinter`。它会先通过
`templatePrint` 静默生成并上传 PDF，再由 `ImagePrint` 展示 PDF。当前
`reportPdfUpload.js` 将所有横向模板无条件合成为 A4 纵向上半页，导致横向报告位于纵向
PDF 上半页、下半页留白。

## 目标

- 保留模板 JSON 中的 `option.print.mode`。
- 显式 `native` 的横向模板生成横向整页 PDF，不再套用小册子布局。
- 未配置打印模式的横向模板继续使用现有 A4 纵向上半页小册子，避免兼容性回归。
- `templatePrint` 自身打印按钮在 native 模式下同步 `a32cb2bf` 的图片 iframe 打印行为。
- 纵向模板继续默认 native 打印。
- 保持 `/ybjy`、`ImagePrint` 和外部 `openTemplatePrint` Interface 不变。

## 非目标

- 不修改 `ImagePrint` 弹窗和本机打印服务按钮。
- 不强制所有横向模板改为 native。
- 不同步任意纸张尺寸、旋转和完整 `imageLayout` 配置体系。
- 不重新生成已有 `reportUrl`；旧报告需要业务侧重新生成后才能看到新布局。
- 不运行生产构建。

## Module 与 Interface

### `printMode.js`

纯逻辑 Module，集中解析打印模式和方向：

```js
resolveTemplatePrintMode(canvasOptions, printOption)
shouldUseBookletLayout(canvasOptions, printOption)
resolveNativePrintOrientation(canvasOptions)
getTemplatePrintOption(editorData)
```

规则：

- `printOption.mode` 或 `canvasOptions.print.mode` 为 `native|image` 时使用显式值。
- 未配置时，横向模板回退到 `image`，其他模板回退到 `native`。
- 只有横向且模式不是 `native` 时使用小册子布局。
- `paperDirection === horizontal` 映射为 `landscape`，其他值映射为 `portrait`。

### `useCanvasRenderer.js`

渲染每个模板后，把模板的打印配置作为 `printOption` 保存在 `canvasInstanceMap` 条目中，
不修改第三方 Editor 实例。

### `reportPdfUpload.js`

根据共享策略选择上传 PDF 的页面来源：

- native：直接使用 `getImage()` 返回的原始页；现有 PDF 转换会按图片宽高生成横向或纵向页。
- booklet：先调用 `composeTopHalfA4Images()`，保持 A4 纵向上半页。

### `usePrinter.js`

保持唯一外部 Interface：

```js
executePrint(canvasInstanceMap, onAfterPrint)
```

native 分支临时把编辑器缩放设为 1，导出图片，写入隐藏 iframe，等待图片加载后调用
`window.print()`，最后恢复原缩放。booklet 分支保持现有 A4 上半页打印。

## 错误与资源清理

- 图片列表为空、iframe window 不可用或图片加载失败时中止当前批次。
- 成功和失败路径都恢复原始编辑器缩放。
- native 错误提示“原生打印失败，请重试”；booklet 错误提示保持不变。
- iframe 通过 `afterprint`、父窗口 focus 和 60 秒超时幂等清理。
- 任一实例失败时不触发 `onAfterPrint`。

## 验收标准

- 显式 native 横向报告上传时，PDF 转换接收原始横向图片。
- 未配置模式的横向报告仍接收小册子合成图片。
- native 横向直接打印生成 `@page { size: landscape; margin: 0; }`。
- native 纵向直接打印生成 portrait 页面。
- native 打印不再调用 `canvas-editor.executePrint()`。
- 横向小册子现有测试继续通过。
- 定向及全部 templatePrint Node 测试通过；不执行生产构建。
