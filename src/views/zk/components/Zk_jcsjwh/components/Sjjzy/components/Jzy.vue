<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 校准液页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 mb-[12px]">
      <el-button type="primary" @click="handleAdd" :icon="Plus">新增校准液</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable 
        ref="tableRef" 
        class="flex-1" 
        :columns="columns" 
        :pagination-is-show="true" 
        :get-list-api="getTableListApi"
      >
        <template #action="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_jzy ref="dialogRef" @refresh="refreshTable" />
  </div>
</template>

<script setup>
import { ref, onMounted,watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_jzy from "./Dialog_add_jzy.vue";

const props = defineProps({
  selectedId: { type: [String, Number], required: true },
  selectedRow: { type: Object, default: () => ({}) }
});

const tableRef = ref();
const dialogRef = ref();

// 表格列配置
const columns = [
  { prop: "calibrationName", label: "校准液名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "manufacturer", label: "厂商", minWidth: 120, showOverflowTooltip: true },
  { prop: "batchCode", label: "批号", minWidth: 120, showOverflowTooltip: true },
  { prop: "validityPeriod", label: "有效期", minWidth: 120 },
  { prop: "startDate", label: "开始日期", minWidth: 120 },
  { prop: "endDate", label: "截至日期", minWidth: 120 },
  { prop: "currentUsage", label: "当前使用", minWidth: 100,format: (row) => row.currentUsage === 1 ? "是" : "否" },
  { prop: "action", label: "操作", width: 150, align: "center" }
];

/**
 * 获取校准液列表（Mock）
 */
const getTableListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          reagentId: props.selectedId,
          calibrationName: "校准液1",
          manufacturer: "厂商1",
          batchCode: "20250901",
          validityPeriod: "2025/11/11",
          startDate: "2025/10/11",
          endDate: "2025/11/11",
          currentUsage: "是"
        }
      ];

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length
        }
      });
    }, 200);
  });
};

const refreshTable = () => {
  tableRef.value?.getList({}, true);
};

const handleAdd = () => {
  dialogRef.value?.openDialog({ reagentId: props.selectedId, reagentName: props.selectedRow.reagentName });
};

const handleEdit = (row) => {
  dialogRef.value?.openDialog(row);
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该校准液？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    // TODO: 调用删除接口
    ElMessage.success("删除成功");
    refreshTable();
  } catch (e) {
    // 取消删除
  }
};

watch(() => props.selectedId, () => {
  refreshTable();
});
onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss"></style>