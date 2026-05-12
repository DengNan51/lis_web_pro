<!--
 * @Description: 手动分发弹窗
-->
<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose" @opened="handleOpened">
    <!-- 表格区域 -->
    <div class="h-[400px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :is-loading="true" :highlight-current-row="false" :pagination-is-show="false" :index-type="true" />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-center gap-3">
        <el-button @click="handleClose" size="large">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading" size="large">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybqs_listDistribution_ff, ybqs_manualDistribution_ff } from "@/api/server/ybqs/ybqs.js";
const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const currentLabApplyIds = ref([]);

// 表格列定义
const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "itemName", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "groupName", label: "分发小组", minWidth: 200 }
];

// 打开弹窗
const open = async (data = []) => {
  visible.value = true;

  // 关键：仅使用选中行里的申请单ID作为查询条件
  const labApplyIds = (data || []).map((item) => item.labApplyId || item.id).filter((id) => id);
  if (!labApplyIds.length) {
    ElMessage.warning("未获取到申请单ID");
    return;
  }
  currentLabApplyIds.value = labApplyIds;
};

// 弹窗打开完成后查询列表（确保首次打开时 tableRef 已挂载）
const handleOpened = async () => {
  if (!currentLabApplyIds.value.length) return;
  try {
    // 通过 ShowTable 统一触发接口拉取，直接使用接口返回数据
    await tableRef.value?.getList({}, true);
  } catch (error) {
    console.error("分发查询失败:", error);
  }
};

// 表格数据查询接口
const getListApi = async () => {
  return await ybqs_listDistribution_ff({
    labApplyIds: currentLabApplyIds.value,
    groupId: []
  });
};

// 确认分发
const handleConfirm = async () => {
  const currentTableData = tableRef.value?.tableData || [];
  // 验证是否所有行都已选择分发小组
  const unassigned = currentTableData.filter((row) => !row.groupId);
  if (unassigned.length > 0) {
    ElMessage.warning("请为所有标本选择分发小组");
    return;
  }

  loading.value = true;
  try {
    // 构建提交数据
    const submitData = currentTableData.map((row) => ({
      labApplyId: row.labApplyId, // 使用labApplyId字段
      groupId: row.groupId
    }));

    // 调用分发API
    await ybqs_manualDistribution_ff(submitData);

    ElMessage.success(`已成功分发 ${currentTableData.length} 个标本`);
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("分发失败:", error);
    // ElMessage.error(error?.message || "分发失败");
  } finally {
    loading.value = false;
  }
};

// 关闭弹窗
const handleClose = () => {
  currentLabApplyIds.value = [];
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
/* 按钮样式 */
:deep(.el-button--large) {
  padding: 12px 32px;
  font-size: 16px;
}
</style>
