<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 定性Tab - 上下表格结构
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden gap-3">
    <!-- 上部：定性时间段列表 -->
    <div class="flex-1 flex flex-col min-h-0">
      <div class="flex items-center px-1 pb-3">
        <div class="flex-1 text-[#333] text-[14px] font-semibold">定性时间段配置</div>
        <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable 
          ref="topTableRef" 
          class="flex-1" 
          :columns="topColumns" 
          :pagination-is-show="true" 
          :get-list-api="getTopListApi"
          :highlight-current-row="true"
          @row-click="onRowClick"
        >
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 下部：定性详情 -->
    <div class="flex-1 flex flex-col min-h-0 pt-3">
      <div class="flex items-center px-1 pb-3">
        <div class="flex-1 text-[#333] text-[14px] font-semibold">定性详情</div>
      </div>
      <div class="flex-1 min-h-0">
        <template v-if="selectedItem && selectedItem.id">
          <ShowTable 
            ref="bottomTableRef" 
            class="flex-1" 
            :columns="bottomColumns" 
            :pagination-is-show="false" 
            :get-list-api="getBottomListApi" 
          />
        </template>
        <el-empty v-else description="请先选择上方时间段" :image-size="80" />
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
  phzbzc_getTargetStdDevByBatchId, // 获取时间段列表（上表格）
  phzbzc_getTargetStdDevDetailPage, // 获取时间段明细（下表格）
  phzbzc_deleteTargetStdDevConfig // 删除时间段配置
} from "@/api/server/zk/Zkjcsjwh.js";

const props = defineProps({
  selectedPh: { type: Object, default: () => ({}) },
  searchInstrumentId: { type: [Number, String], default: 0 }
});

const topTableRef = ref();
const bottomTableRef = ref();
const selectedItem = ref(null);
const dialogRef = ref();

// 上表格列配置（定性时间段列表）
const topColumns = [
  { prop: "targetValueStartDate", label: "开始日期", minWidth: 160, showOverflowTooltip: true, format: (row) => dayjs(row.targetValueStartDate).format("YYYY-MM-DD") },
  { prop: "targetValueEndDate", label: "截至日期", width: 160, format: (row) => dayjs(row.targetValueEndDate).format("YYYY-MM-DD") },
  { prop: "remark", label: "备注", minWidth: 120, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 140, fixed: "right", align: "center" }
];

// 下表格列配置（定性详情）
const bottomColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 100 },
  { prop: "qualitativeDescription", label: "定性描述", minWidth: 200, showOverflowTooltip: true }
];

/**
 * 获取上表格列表（根据批号ID分页查询定性时间段）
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
      periodType: 1 // 时间段配置类型：0-靶值标准差（定量），1-定性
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
    console.error("获取定性时间段列表失败:", error);
    ElMessage.error("获取定性时间段列表失败");
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 获取下表格列表（分页查询定性详情）
 */
const getBottomListApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  try {
    const res = await phzbzc_getTargetStdDevDetailPage({
      periodId: selectedItem.value.id,
      instrumentQcMaterialId: props.selectedPh.instrumentQcMaterialId
    });

    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          records: res.data?.qualitativeDetails || [] // 定性使用 qualitativeDetails
        }
      };
    }
    return { code: 200, data: { records: [], total: 0 } };
  } catch (error) {
    console.error("获取定性详情失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

/**
 * 刷新上表格
 */
const refreshTopTable = async () => {
  await topTableRef.value?.getList({ batchId: props.selectedPh.batchId }, true);
  // 默认选中第一行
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
  dialogRef.value?.open(null, "dx", props.selectedPh);
};

/**
 * 编辑
 */
const handleEdit = (row) => {
  // 传递时间段信息、批号信息给弹框，仪器ID通过 props 传递
  dialogRef.value?.open(row, "dx", props.selectedPh);
};

/**
 * 删除时间段配置
 */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("是否确定删除此定性时间段配置？", "提示", {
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
  
  if (isEdit) {
    // 编辑模式：只刷新下表格（bottomTableRef），保持上表格选中行不变
    if (selectedItem.value && selectedItem.value.id) {
      await bottomTableRef.value?.getList({ id: selectedItem.value.id }, true);
    }
  } else {
    // 新增模式：刷新上表格并选中第一行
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
