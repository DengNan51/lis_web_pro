<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 靶值标准差Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 上部：项目列表 -->
    <div class="flex-1 border-b border-[#e5e6eb] flex flex-col min-h-0">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="topTableRef" class="flex-1" :columns="topColumns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getTopListApi" @handleRowClick="onRowClick">
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 下部：靶值标准差详情 -->
    <div class="flex-1 flex flex-col min-h-0 pt-3">
      <div class="flex items-center px-1 pb-3">
        <div class="flex-1 text-[#333] text-[14px] font-semibold">靶值标准差详情</div>
      </div>
      <div class="flex-1 min-h-0">
        <template v-if="selectedItem && selectedItem.id">
          <ShowTable ref="bottomTableRef" class="flex-1" :columns="bottomColumns" :pagination-is-show="false" :get-list-api="getBottomListApi" />
        </template>
        <el-empty v-else description="请先选择上方项目" :image-size="80" />
      </div>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_bzAnddx ref="dialogRef" :search-instrument-id="searchInstrumentId" :selected-ph="props.selectedPh" @success="onSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_bzAnddx from "./Dialog_add_bzAnddx.vue";
import dayjs from "dayjs";
import {
  phzbzc_getTargetStdDevByBatchId, //topTableRef靶值标准差列表
  phzbzc_getTargetStdDevDetailPage, //bottomTableRef靶值标准差详情列表
  phzbzc_deleteTargetStdDevConfig, //删除
  yqzkw_getProjectList
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  selectedPh: { type: Object, default: () => ({}) },
  searchInstrumentId: { type: [Number, String], default: 0 }
});

const topTableRef = ref();
const bottomTableRef = ref();
const selectedItem = ref(null);
const dialogRef = ref();

// 获取仪器质控物下启用项目(status=1)的itemId集合
const getActiveItemIds = async (instQcMatId) => {
  if (!instQcMatId) return new Set();
  const res = await yqzkw_getProjectList({ pageNum: 1, pageSize: 9999, instQcMatId });
  return new Set((res?.data?.records || []).filter((i) => i.status === 1).map((i) => i.itemId));
};

// 上表格列配置（靶值标准差时间段列表）
const topColumns = [
  { prop: "targetValueStartDate", label: "靶值开始日期", minWidth: 160, showOverflowTooltip: true, format: (row) => dayjs(row.targetValueStartDate).format("YYYY-MM-DD") },
  { prop: "targetValueEndDate", label: "靶值结束日期", width: 160, format: (row) => dayjs(row.targetValueEndDate).format("YYYY-MM-DD") },
  { prop: "remark", label: "备注", minWidth: 120, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 140, fixed: "right", align: "center" }
];

// 下表格列配置
const bottomColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "stdDev", label: "标准差", minWidth: 100 },
  { prop: "cvValue", label: "CV值", minWidth: 100 },
  { prop: "allowCvValue", label: "允许CV值", minWidth: 120 },
  { prop: "specialHandle", label: "特殊处理", minWidth: 120, format: (row) => typeOptions.find((item) => item.value == row.specialHandle)?.label }
];
const typeOptions = [
  { value: 0, label: "正常判定" },
  { value: 1, label: "即刻法" },
  { value: 2, label: "不参与" }
];

/**
 * 获取上表格列表（根据批号ID分页查询周期）
 */
const getTopListApi = async (params) => {
  if (!props.selectedPh || !props.selectedPh.batchId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  try {
    const res = await phzbzc_getTargetStdDevByBatchId({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 10,
      materialBatchId: props.selectedPh.id,
      periodType: 0 //时间段配置类型：0-靶值标准差（定量），1-定性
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
    console.error("获取靶值标准差列表失败:", error);
    ElMessage.error("获取靶值标准差列表失败");
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 获取下表格列表（分页查询时间段明细）
 */
const getBottomListApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  try {
    const activeIds = await getActiveItemIds(props.selectedPh.instrumentQcMaterialId);

    const res = await phzbzc_getTargetStdDevDetailPage({
      // pageNum: params?.pageNum || params?.currentPage || 1,
      // pageSize: params?.pageSize || 10,
      periodId: selectedItem.value.id,
      instrumentQcMaterialId: props.selectedPh.instrumentQcMaterialId
    });

    if (res.code === 200 && res.data) {
      let list = res.data?.quantitativeDetails || [];
      if (activeIds.size) {
        list = list.filter((row) => activeIds.has(row.itemId));
      }
      return {
        code: 200,
        data: {
          records: list
          // total: res.data.total || 0,
          // size: res.data.size || params?.pageSize || 10,
          // current: res.data.current || 1
        }
      };
    }
    return { code: 200, data: { records: [], total: 0 } };
  } catch (error) {
    console.error("获取靶值标准差明细失败:", error);
    // ElMessage.error("获取靶值标准差明细失败");
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 刷新上表格
 */
const refreshTopTable = async () => {
  await topTableRef.value?.getList({ batchId: props.selectedPh.batchId }, true);
  //默认选中第一行
  if (topTableRef.value?.tableData?.length > 0) {
    topTableRef.value?.elTableRef?.setCurrentRow(topTableRef.value?.tableData?.[0]);
    selectedItem.value = topTableRef.value?.tableData?.[0];
    // 等待 DOM 更新后再请求下表格数据
    await nextTick();
    await bottomTableRef.value?.getList({ id: topTableRef.value?.tableData?.[0].id }, true);
  } else {
    // 表格数据为空时，清空选中项
    selectedItem.value = null;
  }
};

/**
 * 行点击事件 - 点击后刷新下表格
 */
const onRowClick = (row) => {
  if (!row || !row.id) {
    selectedItem.value = null;
    return;
  }
  selectedItem.value = row;
  // 刷新下表格数据
  bottomTableRef.value?.getList({ id: row.id }, true);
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
  dialogRef.value?.open(null, "bzbzc", props.selectedPh);
};

/**
 * 编辑
 */
const handleEdit = (row) => {
  // 传递项目信息、批号信息给弹框，仪器ID通过 props 传递
  dialogRef.value?.open(row, "bzbzc", props.selectedPh);
};

/**
 * 删除时间段配置
 */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("是否确定删除此靶值标准差", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await phzbzc_deleteTargetStdDevConfig({ id: row.id });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      await refreshTopTable();
      // 如果删除的是当前选中项，清空选中状态
      if (selectedItem.value?.id === row.id) {
        selectedItem.value = null;
      }
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败:", e);
      ElMessage.error("删除失败");
    }
  }
};

/**
 * 保存成功回调
 * @param {Object} options - { isEdit: boolean } 是否为编辑操作
 */
const onSaveSuccess = async (options = {}) => {
  const { isEdit } = options;

  await topTableRef.value?.getList({ batchId: props.selectedPh.batchId }, true);
  if (isEdit && selectedItem.value) {
    const targetObj = topTableRef.value?.tableData?.find((item) => item.id == selectedItem.value.id);
    if (targetObj) {
      topTableRef.value?.elTableRef?.setCurrentRow(targetObj);
      selectedItem.value = targetObj;
      await nextTick();
      await bottomTableRef.value?.getList({ id: targetObj.id }, true);
    } else {
      selectedItem.value = null;
    }
  } else {
    await refreshTopTable();
  }
};

// 监听 selectedPh 变化
watch(
  () => props.selectedPh,
  async (newVal) => {
    if (newVal && newVal.batchId) {
      selectedItem.value = null; // 先清空选中项
      await refreshTopTable(); // 再刷新表格（会自动选中第一行）
    }
  },
  { immediate: false }
);
onMounted(() => {
  refreshTopTable();
});
</script>

<style scoped></style>
