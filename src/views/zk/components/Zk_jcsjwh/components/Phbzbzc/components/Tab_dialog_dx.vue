<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 弹框内-定性Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 表格 -->
    <div class="h-[400px]">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :data="tableData"
        :is-show-selection="true" @handleSelectionChange="handelTaleSelection">
        <!-- 项目 -->
        <template #itemName="{ row }">
          <span>{{ row.itemName }}</span>
        </template>

        <!-- 简称 -->
        <template #itemShortName="{ row }">
          <span>{{ row.itemShortName }}</span>
        </template>

        <!-- 定性描述 -->
        <!-- <template #qualitativeDescription="{ row }">
          <el-input v-model="row.qualitativeDescription" placeholder="请输入定性描述" />
        </template> -->

        <!-- 特殊处理 -->
        <template #specialHandle="{ row }">
          <div class="flex items-center gap-2">
            <el-button plain size="small" @click="handleSpecialEdit(row)">编辑</el-button>
            <el-select v-model="row.specialHandle" placeholder="请选择" class="w-[120px]">
              <el-option label="正常判定" :value="0" />
              <el-option label="即刻法" :value="1" />
              <el-option label="不参与" :value="2" />
            </el-select>
          </div>
        </template>
      </ShowTable>
    </div>
    <!--<div class="flex items-center mt-3 pt-3 border-t">-->
    <!--  <div class="ml-auto flex gap-2">-->
    <!--    <el-button @click="handleCopyPrevious">复制上次批号设置值</el-button>-->
    <!--  </div>-->
    <!--</div>-->
    <!-- 特殊处理编辑弹框 -->
    <Dialog_dx_edit_special ref="dialogEditSpecialRef" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_dx_edit_special from "./Dialog_dx_edit_special.vue";
import {
  phzbzc_getLastSettings //查询上次批号设置值
} from "@/api/server/zk/Zkjcsjwh.js";

const props = defineProps({
  basicInfo: { type: Object, default: () => ({}) },
  searchInstrumentId: { type: [Number, String], default: 0 },
  selectedPh: { type: Object, default: () => ({}) }
});

const tableRef = ref();
const dialogEditSpecialRef = ref(); // 特殊处理编辑弹框引用
// 列配置
const columns = [
  { prop: "itemName", label: "项目", minWidth: 140 },
  { prop: "itemShortName", label: "简称", width: 100 },
  { prop: "qualitativeDescription", label: "定性描述", minWidth: 200 },
  { prop: "specialHandle", label: "特殊处理", minWidth: 200 }
];

// 表格数据（Mock）
const tableData = ref([]);
const TYPE_COLOR_MAP = {
  1: "#22c55e",
  2: "#ef4444",
  3: "#eab308",
  4: "#6b7280"
};

// 统一补齐颜色字段，避免动态面板数据只保存文案不保存颜色
const formatSpecialInfo = (list = []) => {
  return list.map((item) => ({
    ...item,
    color: item.color || TYPE_COLOR_MAP[item.type] || ""
  }));
};

/**
 * 特殊处理编辑 - 传递行对象和索引给弹框
 */
const handleSpecialEdit = (row) => {
  // 找到该行在表格中的索引
  const rowIndex = tableData.value.findIndex((item) => item === row);
  if (rowIndex !== -1) {
    dialogEditSpecialRef.value?.open(row, rowIndex, updateSpecialInfo);
  }
};

/**
 * 更新specialInfo - 由Dialog_dx_edit_special调用（前端保存）
 * @param {Number} rowIndex - 行在表格中的索引
 * @param {Array} newSpecialInfo - 新的specialInfo数组
 */
const updateSpecialInfo = (rowIndex, newSpecialInfo) => {
  console.log("newSpecialInfo", newSpecialInfo)
  // 通过索引直接更新表格数据
  if (tableData.value[rowIndex]) {
    const specialInfo = formatSpecialInfo(newSpecialInfo);
    //newSpecialInfo是list 需要转成json字符串
    tableData.value[rowIndex].dynamicPanelJson = JSON.stringify(specialInfo);
    tableData.value[rowIndex].qualitativeDescription = specialInfo.map(item => item.label + item.result).join(",");
    console.log(`已更新第 ${rowIndex + 1} 行（${tableData.value[rowIndex].itemName}）的 dynamicPanelJson:`, specialInfo);
  }
};

/**
 * 复制上次批号设置值
 */
const handleCopyPrevious = () => {
  // 需要换接口
  phzbzc_getLastSettings({
    materialBatchId: props.selectedPh.id
  }).then((res) => {
    if (res.code == 200) {
      ElMessage.success("复制成功");
      // 通过 itemId 匹配并回填定性配置字段
      tableData.value.forEach((item) => {
        const targetItem = res.data?.details.find((i) => i.itemId == item.itemId);
        if (targetItem) {
          item.qualitativeDescription = targetItem.qualitativeDescription;
          item.specialHandle = targetItem.specialHandle;
          item.dynamicPanelJson = targetItem.dynamicPanelJson;
        }
      });
    }
  });
};

/**
 * 关闭 - 由父组件处理，这里不需要
 */
const handleClose = () => {
  // 清空数据逻辑由父组件处理
};
//表格勾选数据
const tabelSelectRows = ref([])
//勾选变化
const handelTaleSelection = (rows) => {
  console.log('handelTaleSelection rows:', rows)
  tabelSelectRows.value = rows
}

/**
 * 获取数据（供父组件调用）
 */
const getData = () => {
  return {
    tableData: tabelSelectRows.value
  };
};

/**
 * 加载数据（编辑时由父组件调用）
 */
const loadData = (data) => {
  console.log('123', data)
  tableData.value = data;
  //默认全部勾选
  tabelSelectRows.value = []
  //勾选表格中所有数据
  tableRef.value?.elTableRef?.toggleAllSelection();
  //获取表格勾选数据
  tabelSelectRows.value = tableRef.value?.elTableRef?.getSelectionRows();
};

defineExpose({ getData, loadData });
</script>

<style scoped></style>
