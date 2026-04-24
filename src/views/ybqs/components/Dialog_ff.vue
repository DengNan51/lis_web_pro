<!--
 * @Description: 手动分发弹窗
-->
<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 表格区域 -->
    <div class="h-[400px]" v-loading="tableLoading">
      <ShowTable ref="tableRef" :columns="columns" :data="tableData" :highlight-current-row="false" :pagination-is-show="false" :index-type="true" />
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
const tableLoading = ref(false);
const tableRef = ref();
const tableData = ref([]);

// 表格列定义
const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "appliedItems", label: "申请项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "groupName", label: "分发小组", minWidth: 200 }
];

// 打开弹窗
const open = async (data = []) => {
  visible.value = true;
  tableData.value = [];

  // 关键：弹窗数据改为接口获取（/sampleSign/listDistribution）
  const labApplyIds = (data || []).map((item) => item.labApplyId || item.id).filter((id) => id);
  if (!labApplyIds.length) {
    ElMessage.warning("未获取到申请单ID");
    return;
  }

  tableLoading.value = true;
  try {
    const res = await ybqs_listDistribution_ff({
      labApplyIds,
      groupId: []
    });
    if (res && res.data) {
      // 接口返回：一条申请单可能对应多条项目，这里按 labApplyId 合并展示申请项目
      const map = {};
      res.data.forEach((item) => {
        const key = item.labApplyId;
        if (!map[key]) {
          map[key] = {
            labApplyId: item.labApplyId,
            barCode: item.barCode || "",
            appliedItems: item.itemName || "",
            sampleTypeName: item.sampleTypeName || "",
            groupId: item.groupId,
            groupName: item.groupName
          };
          return;
        }
        if (item.itemName) {
          map[key].appliedItems = map[key].appliedItems ? `${map[key].appliedItems}、${item.itemName}` : item.itemName;
        }
      });
      // 保持和选中数据一致的展示顺序
      tableData.value = labApplyIds.map((id) => map[id]).filter((row) => row);
    }
  } catch (error) {
    console.error("分发查询失败:", error);
  } finally {
    tableLoading.value = false;
  }
};

// 确认分发
const handleConfirm = async () => {
  // 验证是否所有行都已选择分发小组
  const unassigned = tableData.value.filter((row) => !row.groupId);
  if (unassigned.length > 0) {
    ElMessage.warning("请为所有标本选择分发小组");
    return;
  }

  loading.value = true;
  try {
    // 构建提交数据
    const submitData = tableData.value.map((row) => ({
      labApplyId: row.labApplyId, // 使用labApplyId字段
      groupId: row.groupId
    }));

    // 调用分发API
    await ybqs_manualDistribution_ff(submitData);

    ElMessage.success(`已成功分发 ${tableData.value.length} 个标本`);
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
  tableData.value = [];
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
