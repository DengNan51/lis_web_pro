<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 定性Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 mb-[12px]">
      <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="true" :get-list-api="getListApi">
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_bzAnddx ref="dialogRef" :search-instrument-id="searchInstrumentId" @success="onSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_bzAnddx from "./Dialog_add_bzAnddx.vue";
import { cloneDeep } from "lodash";
import {
  phzbzc_getQualitativePage, //获取定性列表
  phzbzc_deleteQualitativeByBatch //删除定性
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  selectedPh: { type: Object, default: () => ({}) },
  searchInstrumentId: { type: [Number, String], default: 0 }
});

const tableRef = ref();
const dialogRef = ref();

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "qualitativeDescription", label: "定性描述", minWidth: 200, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 180, fixed: "right", align: "center" }
];

/**
 * 获取定性列表数据（根据批号ID分页查询定性配置）
 */
const getListApi = async (params) => {
  if (!props.selectedPh || !props.selectedPh.batchId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  try {
    const res = await phzbzc_getQualitativePage({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 10,
      batchId: props.selectedPh.batchId
    });

    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          records: res.data.records || [],
          total: res.data.total || 0,
          size: res.data.size || params?.pageSize || 10,
          current: res.data.current || 1
        }
      };
    }
    return { code: 200, data: { records: [], total: 0 } };
  } catch (error) {
    console.error("获取定性列表失败:", error);
    ElMessage.error("获取定性列表失败");
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 刷新表格
 */
const refreshTable = () => {
  tableRef.value?.getList({ id: props.selectedPh.batchId }, true);
};

/**
 * 新增
 */
const handleAdd = () => {
  if (!props.selectedPh || !props.selectedPh.batchId) {
    ElMessage.warning("请先选择批号");
    return;
  }
  // 传递批号信息给弹框，仪器ID通过 props 传递
  dialogRef.value?.open(null, "dx", props.selectedPh);
};

/**
 * 编辑
 */
const handleEdit = (row) => {
  // 传递项目信息、批号信息给弹框，仪器ID通过 props 传递
  let tableRow = cloneDeep({ ...row, qualitativePeriods: tableRef.value?.tableData });
  dialogRef.value?.open(tableRow, "dx", props.selectedPh);
};

/**
 * 删除定性配置（根据批号ID删除）
 */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前批号的所有定性配置？删除后将无法恢复！", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await phzbzc_deleteQualitativeByBatch({ id: row.id });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
    } else {
      // ElMessage.error(res.message || '删除失败');
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败:", e);
      // ElMessage.error('删除失败');
    }
  }
};

/**
 * 保存成功回调
 */
const onSaveSuccess = () => {
  refreshTable();
};

// 监听 selectedPh 变化
watch(
  () => props.selectedPh,
  (newVal) => {
    if (newVal && newVal.batchId) {
      refreshTable();
    }
  },
  { immediate: false }
);
onMounted(() => {
  refreshTable();
});
</script>

<style scoped></style>
