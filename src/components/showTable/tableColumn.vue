<!--
 * @Description: 递归表格列组件，支持多级表头
-->
<template>
  <!-- 有子列的情况 - 多级表头 -->
  <el-table-column
    v-if="column.children && column.children.length > 0"
    :label="column.label"
    :width="column.width"
    :min-width="column.minWidth"
    :fixed="column.fixed"
    :show-overflow-tooltip="column.showOverflowTooltip"
    :align="column.align || columnDefault.align"
    :header-align="column.headerAlign"
    :class-name="column.className"
    :label-class-name="column.headerClassName"
  >
    <!-- 父级表头支持自定义 -->
    <template v-if="column.prop" #header>
      <slot :name="`${column.prop}-header`">
        {{ column.label }}
      </slot>
    </template>

    <!-- 递归渲染子列 -->
    <TableColumn
      v-for="(childCol, childIndex) in column.children"
      :key="childIndex"
      :column="childCol"
      :column-default="columnDefault"
    >
      <!-- 透传所有插槽 -->
      <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps" />
      </template>
    </TableColumn>
  </el-table-column>

  <!-- 普通列 - 叶子节点 -->
  <el-table-column
    v-else
    :type="column.type"
    :prop="column.prop"
    :label="column.label"
    :width="column.width"
    :min-width="column.minWidth"
    :fixed="column.fixed || columnDefault.fixed"
    :show-overflow-tooltip="column.showOverflowTooltip !== undefined ? column.showOverflowTooltip : columnDefault.showOverflowTooltip"
    :align="column.align || columnDefault.align"
    :header-align="column.headerAlign"
    :class-name="column.className"
    :label-class-name="column.headerClassName"
  >
    <!-- 表头支持自定义 -->
    <template v-if="column.prop" #header>
      <slot :name="`${column.prop}-header`">
        {{ column.label }}
      </slot>
    </template>

    <!-- 列内容 -->
    <template #default="{ row, $index }">
      <slot :name="column.prop" :row="row" :index="$index">
        {{ column.format ? column.format(row) : row[column.prop] }}
      </slot>
    </template>
  </el-table-column>
</template>

<script setup>
defineProps({
  column: {
    type: Object,
    required: true
  },
  columnDefault: {
    type: Object,
    default: () => ({
      showOverflowTooltip: true,
      fixed: false,
      align: "left"
    })
  }
});
</script>
