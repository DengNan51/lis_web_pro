<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-16 11:07:30
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-29 14:11:33
 * @FilePath: \lis_web\src\views\ybsj\components\Dialog_cancel.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<!--
 * @Description: 取消操作通用弹窗（取消采样、取消送检等）
-->
<template>
  <el-dialog v-model="visible" :title="title" width="900px" :close-on-click-modal="false" destroy-on-close>
    <!-- 提示信息 -->
    <div class="flex items-center gap-2 mb-4 text-base">
      <el-icon :size="18" color="#f56c6c">
        <WarningFilled />
      </el-icon>
      <span>{{ message }}</span>
    </div>

    <!-- 数据表格 -->
    <div class="h-[500px] overflow-auto">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="props.tableData" :is-show-selection="false" :row-style="getRowStyle">
        <template #sampleGroupName="{ row }">
          <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleGroupName }}</el-tag>
        </template>
      </ShowTable>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
const props = defineProps({
  title: {
    type: String,
    default: "取消操作"
  },
  message: {
    type: String,
    default: "是否取消以下条码？"
  },
  columns: {
    type: Array,
    default: () => [
      { prop: "patientId", label: "登记号", width: 120 },
      { prop: "patientName", label: "患者姓名", width: 100 },
      { prop: "barcode", label: "条码号", width: 150 },
      { prop: "sampleTime", label: "送检时间", width: 160 },
      { prop: "testItem", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
      { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, showOverflowTooltip: true },
      { prop: "sampleType", label: "样本类型", width: 100 }
    ]
  },
  tableData: {
    type: Array,
    default: () => []
  }
});

const visible = ref(false);
const loading = ref(false);

const emit = defineEmits(["confirm"]);

// 打开弹窗
const open = () => {
  visible.value = true;
};

// 关闭弹窗
const handleClose = () => {
  visible.value = false;
};

// 确认操作
const handleConfirm = () => {
  loading.value = true;
  // 触发父组件的确认事件
  emit("confirm", props.tableData);
  loading.value = false;
  handleClose();
};

defineExpose({
  open
});
</script>

<style scoped>
:deep(.el-table) {
  font-size: 14px;
}
</style>
