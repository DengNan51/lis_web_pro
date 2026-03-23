<!--
 * @Description: 打印回单/打印条码弹窗组件（通用）
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="600px" :close-on-click-modal="false" destroy-on-close draggable :modal="false" :modal-penetrable="true"  :close-on-press-escape="false" bottom="3vh" right="3vw">
    <!-- 统计信息区域 -->
    <div class="flex items-center gap-4 mb-4 text-sm">
      <span>共计: <span class="font-semibold text-blue-600">{{ statistics.total }}</span></span>
      <!-- <span>成功: <span class="font-semibold text-green-600">{{ statistics.success }}</span></span>
      <span>失败: <span class="font-semibold text-red-600">{{ statistics.fail }}</span></span> -->
    </div>

    <!-- 表格区域 -->
    <div class="h-[400px] overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" />
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="visible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  title: {
    type: String,
    default: "条码打印"
  },
  columns: {
    type: Array,
    default: () => [
      { prop: "registrationNo", label: "登记号", minWidth: 120 },
      { prop: "patientName", label: "患者姓名", minWidth: 100 },
      { prop: "barcode", label: "条码号", minWidth: 140 },
      { prop: "orderTime", label: "开单时间", minWidth: 160 },
      // { prop: "printStatus", label: "打印状态", minWidth: 100 }
    ]
  },
  data: {
    type: Array,
    default: () => []
  }
});

const visible = ref(false);
const tableRef = ref();
const tableData = ref([]);

const dialogTitle = computed(() => props.title);

// 统计信息
const statistics = computed(() => {
  const total = tableData.value.length;
  const success = tableData.value.filter(item => item.printStatus === "success").length;
  const fail = tableData.value.filter(item => item.printStatus === "fail").length;
  
  return {
    total,
    success,
    fail
  };
});

// 打开弹窗
const openDialog = (data) => {
  tableData.value = data || [];
  visible.value = true;
  
  // 延迟加载表格数据
  setTimeout(() => {
    tableRef.value?.getList({}, true);
  }, 100);
};

// 获取列表数据
const getListApi = async () => {
  return {
    code: 200,
    data: {
      total: tableData.value.length,
      records: tableData.value
    }
  };
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>
