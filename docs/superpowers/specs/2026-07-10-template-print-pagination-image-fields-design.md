# templatePrint 分页图片字段同步设计

## 背景

`src/components/templatePrint` 由 `mc-emrtool-web/src/views/print.vue` 拆分而来。上游提交
`ebac97045b7922b0f2bc161e781d775d2da3009f` 新增了按指定动态图片字段判断“有图/无图”分页模式的能力，
LIS 的拆分版本尚未包含该行为。

本设计在保持 `templatePrint` 现有组件边界的前提下，同步该提交在 `print.vue` 中的运行时行为。

## 目标

- 支持从 `maxRows.imageRule.paginationImageFields` 读取参与分页判定的图片字段。
- 只让配置命中的动态图片绑定影响“有图/无图”分页模式。
- 将字符串形式的 `null` 和 `undefined` 视为空图片值。
- 原模板和切换后的模板分别使用当前流程解析出的 `imageRule`。
- 未配置 `paginationImageFields` 的旧模板保持现有行为。

## 非目标

- 不把上游模板编辑器 `RightPanel.vue` 复制到 LIS。该页面负责写入配置，LIS 只消费模板接口返回的配置。
- 不修改 `templatePrint/index.vue`、模板加载、打印、上传或外部调用 hook。
- 不改变现有固定行数策略：有图片使用 12 行，无图片使用 18 行。
- 不扩展上游字段匹配协议，不加入数据集名称维度，也不增加新的配置格式。
- 不进行与本次同步无关的重构。

## 现有边界

| 模块 | 职责 |
| --- | --- |
| `templateRowRules.js` | 解析行数规则、收集动态图片绑定、判断图片数据状态、计算有效分页行数 |
| `useCanvasRenderer.js` | 加载模板与数据，处理原模板/切换模板流程，调用行数规则并渲染 |
| `templateRowRules.test.js` | 对纯规则行为进行回归测试 |

新增逻辑属于分页规则，不新增 composable，也不把规则放回主组件。

## 配置契约

配置位于模板接口返回的 `maxRows` 中：

```json
{
  "imageRule": {
    "paginationImageFields": ["imageBase641", "nested.imageBase642"]
  }
}
```

`paginationImageFields` 接受数组或逗号分隔字符串。字段会去除首尾空白并去重。匹配时同时比较：

- 完整 `bindingPath`；
- `bindingPath` 的最后一级字段名。

该规则与上游提交保持一致。字段匹配不使用 `dataSourceName`，因此相同末级字段名不能按数据集区分。

## 行为设计

### 图片字段筛选

`getDatasetImageDataState` 增加第三个参数 `imageRule = {}`。它先收集模板中的全部动态图片绑定，再按
`paginationImageFields` 分为 `includedBindings` 和 `ignoredBindings`。

- 未配置字段：全部绑定参与判定，行为与当前版本一致。
- 已配置字段：只有命中的绑定参与判定。
- 已配置但模板中没有命中绑定：仍视为启用了指定字段判定，并进入“无图”模式。

状态结果保留上游诊断字段：`configuredFields`、`includedBindings`、`ignoredBindings` 和
`usesPaginationImageFields`。

### 空图片语义

新增图片专用空值判定，在现有空值规则之外，将忽略大小写和首尾空白后的字符串 `null`、`undefined`
视为空值。该语义用于：

- 分页图片状态判断；
- 渲染前删除空动态图片元素；
- 缺失动态图片检查。

普通非图片绑定的空值语义不变。

### 分页模式

当 `usesPaginationImageFields` 为真时，分页模式只依据筛选后是否存在图片数据：

- 存在图片数据：`withImage`，固定 12 行；
- 不存在图片数据：`withoutImage`，固定 18 行。

未启用指定字段判定时，继续使用当前的 `hasImageBinding && !hasImageData` 规则。

### 渲染数据流

`useCanvasRenderer.js` 的两条路径都必须传入对应配置：

1. 原模板：`parsedMaxRowsConfig?.imageRule`。
2. 切换模板：`switchTemplateMaxRowsConfig?.imageRule`；有自己的 `maxRows` 时使用新模板配置，否则沿用当前的原模板配置回退。

该参数必须在切换模板的配置解析完成后传入，避免新模板已有配置时仍误用原模板规则。

## 错误与兼容处理

- `imageRule`、`paginationImageFields` 缺失或类型不支持时，退回旧行为。
- 空数组和空字符串等价于未配置。
- 字段项中的空字符串被过滤，重复字段被去重。
- 不改变现有 `maxRows` JSON 解析失败处理。
- 保留上游 `[pagination-image]` 诊断日志，日志只输出字段和绑定元数据，不输出图片内容。

## 文件变更

1. `src/components/templatePrint/composables/templateRowRules.js`
   - 增加图片专用空值判定。
   - 增加分页图片字段规范化、匹配和过滤函数。
   - 扩展 `getDatasetImageDataState` 的参数与返回状态。
   - 同步分页模式、图片折叠和缺失检查的空值语义。
2. `src/components/templatePrint/composables/useCanvasRenderer.js`
   - 原模板和切换模板调用各补充一个 `imageRule` 参数。
3. `tests/components/templatePrint/templateRowRules.test.js`
   - 增加针对新配置契约和空值语义的回归测试。

## 测试设计

- 未配置字段时，任一动态图片有值仍判定为有图。
- 已配置字段时，未配置图片的值不影响分页状态。
- 数组和逗号字符串配置均可规范化、去重。
- 完整路径和最后一级字段名均可匹配。
- 已配置但没有模板绑定命中时判定为无图。
- `null`、`undefined` 字符串的大小写及首尾空白形式均判定为空图。
- 空值哨兵对应的图片元素会在渲染前被折叠。
- `getEffectiveGroupLine` 对配置字段的有图/无图状态分别返回 12/18。

实现后执行：

```powershell
node --test tests/components/templatePrint/templateRowRules.test.js
node --check src/components/templatePrint/composables/templateRowRules.js
node --check src/components/templatePrint/composables/useCanvasRenderer.js
```

根据改动结果再运行项目现有 `npm run type-check`。遵循仓库策略，不运行生产构建命令。

## 验收标准

- 行为与上游提交 `ebac9704` 的 `print.vue` 变化一致。
- 旧模板没有配置新字段时不发生行为回归。
- 原模板和切换模板均使用各自流程最终解析出的图片字段规则，并保留切换模板无配置时的现有回退行为。
- 新增规则由定向测试覆盖，现有 `templateRowRules` 测试继续通过。
- 运行时代码只修改上述两个职责文件，不引入额外模块或 UI。
