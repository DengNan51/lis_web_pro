<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 弹框内-定性Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 表格 -->
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :data="tableData">
        <!-- 项目 -->
        <template #itemName="{ row }">
          <span>{{ row.itemName }}</span>
        </template>

        <!-- 简称 -->
        <template #itemShortName="{ row }">
          <span>{{ row.itemShortName }}</span>
        </template>

        <!-- 定性描述 -->
        <template #qualitativeDesc="{ row }">
          <el-input v-model="row.qualitativeDesc" placeholder="请输入定性描述" />
        </template>

        <!-- 特殊处理 -->
        <template #specialHandle="{ row }">
          <div class="flex items-center gap-2">
            <el-button plain size="small" @click="handleSpecialEdit(row)">编辑</el-button>
            <el-select v-model="row.specialHandleType" placeholder="请选择" class="w-[120px]">
              <el-option label="正常判定" value="normal" />
              <el-option label="特殊处理" value="special" />
            </el-select>
          </div>
        </template>
      </ShowTable>
    </div>
    <!-- 特殊处理编辑弹框 -->
    <Dialog_dx_edit_special ref="dialogEditSpecialRef" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_dx_edit_special from "./Dialog_dx_edit_special.vue";

const tableRef = ref();
const dialogEditSpecialRef = ref(); // 特殊处理编辑弹框引用
// 列配置
const columns = [
  { prop: "itemName", label: "项目", minWidth: 140 },
  { prop: "itemShortName", label: "简称", width: 100 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 200 },
  { prop: "specialHandle", label: "特殊处理", minWidth: 200 }
];

// 表格数据（Mock）
const tableData = ref([
  {
    id: 1,
    itemName: "白细胞",
    itemShortName: "WBC",
    qualitativeDesc: "",
    specialHandleType: "normal"
  },
  {
    id: 2,
    itemName: "红细胞",
    itemShortName: "RBC",
    qualitativeDesc: "",
    specialHandleType: "normal"
  },
  {
    id: 3,
    itemName: "血红蛋白",
    itemShortName: "HGB",
    qualitativeDesc: "",
    specialHandleType: "normal"
  },
  {
    id: 4,
    itemName: "血小板",
    itemShortName: "PLT",
    qualitativeDesc: "",
    specialHandleType: "normal"
  },
  {
    id: 5,
    itemName: "中性粒细胞",
    itemShortName: "NEU",
    qualitativeDesc: "",
    specialHandleType: "normal"
  }
]);

/**
 * 特殊处理编辑
 */
const handleSpecialEdit = (row) => {
  dialogEditSpecialRef.value?.open(row);
};

/**
 * 关闭 - 由父组件处理，这里不需要
 */
const handleClose = () => {
  // 清空数据逻辑由父组件处理
};

/**
 * 获取数据（供父组件调用）
 */
const getData = () => {
  return {
    tableData: tableData.value
  };
};

defineExpose({ getData });
</script>

<style scoped></style>
