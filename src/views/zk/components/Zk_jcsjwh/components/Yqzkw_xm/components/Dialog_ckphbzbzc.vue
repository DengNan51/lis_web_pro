<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 查看批号靶值标准差弹框
-->
<template>
  <el-dialog 
    :model-value="visible" 
    title="查看批号靶值标准差" 
    width="1200px" 
    :close-on-click-modal="false" 
    @close="onClose"
  >
    <div class="h-[60vh] flex flex-col">
      <div class="flex-1 min-h-0">
        <ShowTable 
          ref="tableRef" 
          class="flex-1" 
          :columns="columns" 
          :pagination-is-show="true" 
          :get-list-api="getListApi"
        />
      </div>
    </div>
    <template #footer>
      <el-button @click="onClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
const props = defineProps({
  selectedId: { type: [String, Number], default: null }
});
const visible = ref(false);
const tableRef = ref(null);

// 列配置
const columns = [
  { prop: "phName", label: "批号", width: 140 },
  { prop: "targetValue", label: "靶值", width: 120 },
  { prop: "standardDeviation", label: "标准差", width: 120 },
  { prop: "startDate", label: "开始日期", minWidth: 160 },
  { prop: "endDate", label: "截至时间", minWidth: 160 }
];

// 获取列表数据（Mock）
const getListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          phName: "1-H",
          targetValue: "10.5",
          standardDeviation: "0.5",
          startDate: "2025-01-01",
          endDate: "2025-12-31"
        },
        {
          id: 2,
          phName: "2-H",
          targetValue: "12.3",
          standardDeviation: "0.6",
          startDate: "2025-01-01",
          endDate: "2025-12-31"
        },
        {
          id: 3,
          phName: "3-H",
          targetValue: "8.9",
          standardDeviation: "0.4",
          startDate: "2025-01-01",
          endDate: "2025-12-31"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

const open = (row) => {
  visible.value = true;
  tableRef.value?.getList({}, true);
};

const onClose = () => {
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped>
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>

