<!--
 * @Author: @tangby 447765893@qq.com
 * @Date: 2024-06-19 15:34:07
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-03 15:50:55
 * @FilePath: \medicalsystem\src\views\systemSettings\components\BasicTable.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="basic_table flex flex-col">
    <el-table
        border
      :data="props.tableData"
      style="width: 100%"
        stripe
      class="flex-1"
      height="100%"
      highlight-current-row
      @row-click="clickRow"
      @selection-change="handleSelectionChange"
      ref="multipleTableRef"
      :row-style="handleRowStyle"
    >
      <el-table-column
        type="selection"
        width="55"
        
        fixed="left"
      />
      <el-table-column type="index" label="序号" width="60"  />
      <template v-for="(item, index) in props.tableColumn" :key="index">
        <template v-if="item.label != '操作'">
          <el-table-column
            :label="item.label"
            :prop="item.prop"
            :min-width="item.minWidth ? item.minWidth : ''"
            show-overflow-tooltip
            :width="item.width ? item.width : ''"
          >
            <template #default="scope" >
              <div class="hiddenText">
                {{ scope.row[item.prop] }}
              </div>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            fixed="right"
            :label="item.label"
            :min-width="item.minWidth ? item.minWidth : ''"
            show-overflow-tooltip
            :width="item.width"
          >
            <template #default="{ row }">
              <template  v-for="(items, indexs) in item.btnlist" :key="indexs">
                <el-button
                link
                :type="items.type"
                size="small"      
                @click.stop="items.handle(row)"
              >
                {{ items.name }}
              </el-button>
              </template>
            </template>
          </el-table-column>
        </template>
      </template>
    </el-table>
    <pagination
        :background="false"
        small="default"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
      v-model:page="page"
      v-model:size="size"
      @onChange="serviceProcessPagination"
    />
  </div>
</template>

<script setup>
import { reactive, ref, toRefs, useSlots } from "vue";
const props = defineProps({
  total: {
    default: 0,
    type: Number,
  },
  size: {
    default: 15,
    type: Number,
  },
  page: {
    default: 1,
    type: Number,
  },
  tableData: {
    default: [{ index: 1 }, { index: 2 }, { index: 3 }],
    type: Array,
  },
  tableColumn: {
    default: [
      {
        label: "操作",
        btnlist: [
          {
            name: "编辑",
            type: "primary",
            icon: "el-icon-edit",
            handle: (row) => {
              console.log(row);
            },
          },
          {
            name: "删除",
            type: "danger",
            icon: "el-icon-delete",
            handle: (row) => {
              console.log(row);
            },
          },
        ],
      },
    ],
    type: Array,
  },
  clickRowIsSelect: {
    type: Boolean,
    default: true,
  },
  tstatus2Disable: {
    type: Boolean,
    default: true,
  },
});
const { total, size, page } = toRefs(props);
const slots = useSlots();
const multipleTableRef = ref();
const multipleSelection = ref([]);
const emit = defineEmits(["paginationChange", "tableSelectChange", "clickRow"]);
// 表格行点击行选中事件
const clickRow = (row) => {
  emit("clickRow", row);
  if (props.clickRowIsSelect) {
    multipleTableRef.value.toggleRowSelection(row, undefined);
  }
};
const handleRowStyle = ({row}) => {
  // console.log(props.tstatus2Disable);
  // console.log(row);
  if (props.tstatus2Disable && row.tstatus == 2) {
    return {color: '#999'};
  }
};
// 表格选中事件
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
  emit("tableSelectChange", multipleSelection.value);
};
// 分页器回调
const serviceProcessPagination = (page) => {
  emit("paginationChange", page);
};
</script>

<style lang="scss" scoped>
.basic_table {
  width: 100%;
  height: 100%;
  overflow: hidden;
  .hiddenText{
    overflow: hidden;       /* 隐藏超出的内容 */
    white-space: nowrap;    /* 不允许文本换行 */
    text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
  }
}
</style>