<!--
 * @Description: 手动分发弹窗
-->
<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 表格区域 -->
    <div class="h-[400px]">
      <ShowTable ref="tableRef" :columns="columns" :data="distributionData" :is-loading="true" :highlight-current-row="false" :pagination-is-show="false" :index-type="true" />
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
const distributionData = ref([]);

// 表格列定义
const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "itemName", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "groupName", label: "分发小组", minWidth: 200 }
];

// 打开弹窗 - 先查询接口，成功后才打开弹窗
const open = async (data = []) => {
  // 关键：仅使用选中行里的申请单ID作为查询条件
  const labApplyIds = (data || []).map((item) => item.labApplyId || item.id).filter((id) => id);
  if (!labApplyIds.length) {
    ElMessage.warning("未获取到申请单ID，样本无法分发");
    return;
  }

  // 先调用接口查询分发数据，失败则不打开弹窗
  try {
    const res = await ybqs_listDistribution_ff({
      labApplyIds,
      groupId: []
    });
    // 处理业务错误码
    if (res && res.code && res.code !== 0 && res.code !== 200) {
      ElMessage.error(res.message || "获取分发规则失败，样本无法分发");
      return;
    }
    // 提取列表数据
    let list = [];
    if (Array.isArray(res?.data)) {
      list = res.data;
    } else if (res?.data?.result) {
      list = res.data.result;
    } else if (res?.data?.records) {
      list = res.data.records;
    }
    distributionData.value = list;
    currentLabApplyIds.value = labApplyIds;
    visible.value = true;
  } catch (error) {
    console.error("分发查询失败:", error);
    // axios 拦截器已展示错误提示，此处不再重复
    return;
  }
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
  distributionData.value = [];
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
