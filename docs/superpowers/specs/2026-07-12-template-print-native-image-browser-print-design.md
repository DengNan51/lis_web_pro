# templatePrint 原生图片打印同步设计

## 背景

`src/components/templatePrint` 由 `mc-emrtool-web/src/views/print.vue` 拆分而来。上游提交
`a32cb2bf8fe5f397ccaafb5df2b4fd1a1a3a8f2c` 将原生打印从
`canvas-editor.executePrint()` 调整为“导出逐页图片后通过隐藏 iframe 调用浏览器打印”，用于规避
A5 等浏览器纸张设置下出现额外空白页的问题。

目标项目当前仍在非横向模板分支直接调用 `executePrint()`；横向模板已具有独立的 A4 上半页
小册子打印逻辑。本设计同步上游原生图片打印行为，同时保留目标项目既有的小册子和批量上传语义。

## 目标

- 非横向模板不再调用 `canvas-editor.executePrint()`。
- 以模板的 `printPixelRatio` 导出全部打印页，并通过隐藏 iframe 打印原始页面图片。
- iframe 使用零页边距、整页视口和 `object-fit: contain`，避免页面溢出产生额外空白页。
- 打印前将编辑器缩放临时调整为 1，成功或失败后都恢复原缩放。
- 横向模板继续合成为 A4 纵向纸张上半页，不改变现有小册子效果。
- 保持批量实例顺序和全部成功后仅触发一次上传回调的现有语义。

## 非目标

- 不同步上游提交 `cce2bf4` 的 `print.mode`、`imageLayout`、`rotation` 等完整打印配置体系。
- 不修改 `templatePrint/index.vue`、模板加载、数据处理、报告上传或外部 `open()` 接口。
- 不改变横向模板的模式判定和 A4 上半页布局。
- 不升级 `@hufe921/canvas-editor` 或新增第三方依赖。
- 不把上传回调改成真实的 `afterprint` 完成通知；它仍表示打印操作已触发。

## 模块图

| 模块 | 职责 |
| --- | --- |
| `templatePrint/index.vue` | 组合界面与调用 `executePrint`，保持不变 |
| `usePrinter.js` | 按顺序编排实例、导出页面、选择打印方式、恢复缩放、触发上传回调 |
| `browserImagePrinter.js` | 隐藏 iframe 文档、打印 CSS、图片加载等待、浏览器打印及清理细节 |
| `printBookletLayout.js` | 横向模板的 A4 上半页图片合成，保持不变 |

`usePrinter().executePrint(canvasInstanceMap, onAfterPrint)` 仍是唯一外部接口。新增模块是内部深模块，
调用者不需要了解 iframe、CSS 或清理时机。

## 数据流

每个实例按 `canvasInstanceMap` 当前枚举顺序串行处理：

1. 读取 `instance.command.getOptions()`。
2. 当 `scale !== 1` 时执行 `executePageScale(1)`。
3. 调用 `getImage({ pixelRatio: printPixelRatio || 3, mode: 'print' })`。
4. 将单值或数组统一为非空图片数组；空数组视为打印失败。
5. 横向模板先调用 `composeTopHalfA4Images`，再按固定 A4 portrait iframe 打印。
6. 非横向模板直接按 native iframe 文档打印；纸张方向由 `paperDirection` 映射。
7. `finally` 中读取最新 options 并恢复原缩放。
8. 所有实例成功后，沿用现有 1 秒延迟，仅调用一次 `onAfterPrint`。

## 浏览器打印文档

原生图片打印使用以下约束：

- `@page { size: portrait|landscape; margin: 0; }`
- `html, body` 为 `100%` 宽高并清除默认间距。
- 每张图片为 `100vw x 100vh`，使用 `object-fit: contain`。
- 每张图片后强制分页，最后一张取消分页。
- 等待 iframe 中全部图片完成加载后才调用 `contentWindow.print()`。
- 通过 `afterprint`、父窗口重新获得焦点和 60 秒兜底三种路径清理 iframe；清理必须幂等。

小册子打印继续使用固定 `A4 portrait`、`210mm x 297mm` 的现有文档样式。

## 错误与兼容处理

- 图片结果为空、iframe window 不可用或图片加载失败时中止当前批次。
- 原生分支错误提示为“原生打印失败，请重试”。
- 横向分支继续提示“横向模板小册子打印失败，请重试”。
- 错误只交给 `usePrinter` 最外层展示一次，避免重复消息。
- 任一实例失败时不触发 `onAfterPrint`，与当前批量打印语义一致。
- `printPixelRatio` 缺失时继续使用默认值 3。

## 文件变更

1. `src/components/templatePrint/composables/browserImagePrinter.js`
   - 新增浏览器图片打印深模块。
   - 统一原生和 A4 portrait 两种 iframe 文档的生命周期。
2. `src/components/templatePrint/composables/usePrinter.js`
   - 移除内联 iframe 实现。
   - 非横向分支改为导出图片并调用原生图片打印。
   - 统一页面导出、空值检查和缩放恢复。
3. `tests/components/templatePrint/printBookletLayout.test.js`
   - 将旧的 `executePrint()` 断言替换为原生图片 iframe 行为。
   - 增加失败时缩放恢复和上传回调抑制测试。
4. `tests/components/templatePrint/browserImagePrinter.test.js`
   - 验证 native landscape 文档和 iframe 清理行为。

## 验收标准

- 非横向模板通过图片 iframe 打印，生成页数与 `getImage()` 返回的非空图片数一致。
- 原生 iframe CSS 与上游提交 `a32cb2bf` 一致。
- 横向模板现有 A4 上半页测试继续通过。
- 成功和失败路径都恢复编辑器原缩放。
- 批量顺序及上传回调语义不变。
- 定向及全部 `templatePrint` Node 测试通过；不运行生产构建。
