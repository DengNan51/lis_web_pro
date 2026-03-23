<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 试剂页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 mb-[12px]">
      <el-button type="primary" @click="handleAdd" :icon="Plus">新增试剂-批号</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="true" :get-list-api="getTableListApi">
        <template #action="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_sj ref="dialogRef" @refresh="refreshTable" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import Dialog_add_sj from "./Dialog_add_sj.vue";
import {
  sjjzy_getSjOrJzyListById, //根据项目ID分页查询试剂/校准液
  sjjzy_deleteSjOrJzy //根据id删除试剂/校准液
} from "@/api/server/zk/Zkjcsjwh";
const props = defineProps({
  selectedId: { type: [String, Number], required: true },
  selectedRow: { type: Object, default: () => ({}) }
});

const tableRef = ref();
const dialogRef = ref();

// 表格列配置
const columns = [
  { prop: "name", label: "试剂名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "manufacturer", label: "厂商", minWidth: 120, showOverflowTooltip: true },
  { prop: "batchNo", label: "批号", minWidth: 120, showOverflowTooltip: true },
  { prop: "expiryDate", label: "有效期", minWidth: 120, format: (row) => row.expiryDate && dayjs(row.expiryDate).format("YYYY-MM-DD") },
  { prop: "startDate", label: "开始日期", minWidth: 120, format: (row) => row.startDate && dayjs(row.startDate).format("YYYY-MM-DD") },
  { prop: "endDate", label: "截至日期", minWidth: 120, format: (row) => row.endDate && dayjs(row.endDate).format("YYYY-MM-DD") },
  { prop: "isEnabled", label: "是否启用", minWidth: 100, format: (row) => (row.isEnabled === 1 ? "是" : "否") },
  { prop: "action", label: "操作", width: 150, align: "center" }
];

/**
 * 获取试剂列表
 */
const getTableListApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const res = await sjjzy_getSjOrJzyListById({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    itemId: props.selectedId,
    type: 0 // 0-试剂
  });
  return res;
};

const refreshTable = () => {
  tableRef.value?.getList({}, true);
};

const handleAdd = () => {
  dialogRef.value?.openDialog({
    itemId: props.selectedId,
    instrumentId: props.selectedRow?.instrumentId,
    type: 0 // 0-试剂
  });
};

const handleEdit = (row) => {
  dialogRef.value?.openDialog(row);
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该试剂批号？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await sjjzy_deleteSjOrJzy({ id: row.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error(e);
      ElMessage.error("删除失败");
    }
  }
};

watch(
  () => props.selectedId,
  () => {
    refreshTable();
  }
);
onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss"></style>
