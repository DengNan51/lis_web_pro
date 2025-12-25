# 质控基础数据维护

## 📁 文件结构

```
Zk_jcsjwh/
├── index.vue                    # 主页面（Tab 切换）
├── README.md                    # 说明文档
└── components/                  # 子组件目录
    ├── Zkwjph/                 # 质控物及批号
    │   ├── Zkwjph.vue
    │   └── components/
    │       ├── Dialog_add_zkw.vue       # 新增质控物弹窗
    │       └── Dialog_add_zkw_ph.vue    # 新增批号弹窗
    ├── Phbzbzc/                # 批号标准备查
    │   └── Phbzbzc.vue
    ├── Yqzkw_xm/               # 仪器质控物-项目
    │   └── Yqzkw_xm.vue
    ├── Zkgz/                   # 质控规则
    │   └── Zkgz.vue
    ├── Dymb/                   # 打印模板
    │   └── Dymb.vue
    ├── Cssz/                   # 参数设置
    │   └── Cssz.vue
    └── Sjjzy/                  # 试剂集中页
        └── Sjjzy.vue
```

## 🎯 功能说明

### 主页面 (index.vue)
- **布局**：顶部 Tab 标签页 + 动态组件内容区
- **Tab 切换**：7 个子功能模块
- **动态加载**：使用 `defineAsyncComponent` 按需加载子组件

### Tab 页说明

| Tab 名称 | 组件名 | 功能描述 |
|---------|--------|---------|
| 质控物及批号 | Zkwjph | 管理质控物信息及其批号 |
| 批号标准备查 | Phbzbzc | 查询批号标准信息 |
| 仪器质控物-项目 | Yqzkw_xm | 配置仪器与质控物的项目关联 |
| 质控规则 | Zkgz | 设置质控规则 |
| 打印模板 | Dymb | 管理打印模板 |
| 参数设置 | Cssz | 系统参数配置 |
| 试剂集中页 | Sjjzy | 试剂集中管理 |

## 📝 开发指南

### 1. 质控物及批号页面 (Zkwjph)

根据截图，该页面应包含：

**左侧区域：**
- 搜索框：名称/厂家/简称
- 新增按钮
- 质控物列表表格
  - 列：序号、质控物名称、标准编码、简称、厂家、浓度水平、是否使用、操作

**右侧区域：**
- 标题：质控物批号
- 新增按钮
- 批号列表表格
  - 列：序号、批号名称、有效日期、开始使用日期、截至日期、操作

**布局参考：**
```vue
<template>
  <div class="h-full w-full flex overflow-hidden gap-3">
    <!-- 左侧：质控物列表 -->
    <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col p-[12px]">
      <!-- 搜索和按钮 -->
      <div class="flex items-center gap-2 mb-[12px]">
        <el-input placeholder="名称/厂家/简称" clearable />
        <el-button type="primary" :icon="Plus">新增</el-button>
      </div>
      
      <!-- 表格 -->
      <div class="flex-1 min-h-0">
        <ShowTable :columns="columns" :get-list-api="getTableList" />
      </div>
    </div>

    <!-- 右侧：批号明细 -->
    <div class="h-full w-[42vw] border border-[#e5e6eb] rounded-md p-[12px] flex flex-col">
      <div class="flex items-center justify-between mb-[12px]">
        <h3 class="text-[16px] font-semibold">质控物批号</h3>
        <el-button type="primary" size="small" :icon="Plus">新增</el-button>
      </div>
      
      <!-- 批号表格 -->
      <div class="flex-1 min-h-0">
        <ShowTable :columns="phColumns" :get-list-api="getPhTableList" />
      </div>
    </div>
  </div>
</template>
```

### 2. 其他页面开发

其他子组件页面可以根据实际业务需求逐步完善，当前已预留占位组件。

## 🔧 技术栈

- **Vue 3**：Composition API + Setup 语法糖
- **Element Plus**：UI 组件库
- **动态组件**：`defineAsyncComponent` 按需加载
- **布局**：Flexbox + Tailwind CSS

## 📖 使用方式

在路由中访问该页面：

```javascript
// 在 src/views/zk/index.vue 的 compMap 中已配置
zk_jcsjwh: defineAsyncComponent(() => import("@/views/zk/components/Zk_jcsjwh/index.vue"))
```

通过左侧菜单点击"质控基础数据维护"即可访问。

## ⚠️ 注意事项

1. 所有子组件目前为占位组件，需要根据实际业务需求逐步完善
2. 表格数据需要对接后端 API
3. 表单验证、权限控制等功能需要后续添加
4. 建议使用 `ShowTable` 组件统一表格样式

