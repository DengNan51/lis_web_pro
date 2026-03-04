<!--
 * @Description: 手动分发弹窗
-->
<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部批量选择小组 -->
    <div class="flex items-center gap-3 mb-4">
      <span class="text-sm font-medium w-[100px]">批量选择小组：</span>
      <searchSelectVal v-model="batchGroup" placeholder="请选择" clearable class="!w-[240px]" :httpFn="jyzsz_getTableList" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" @change="handleBatchChange" />
    </div>

    <!-- 表格区域 -->
    <div class="h-[400px]">
      <ShowTable ref="tableRef" :columns="columns" :data="tableData" :highlight-current-row="false" :pagination-is-show="false" :index-type="true">
        <template #groupId="{ row }">
          <searchSelectVal
            v-model="row.groupId"
            placeholder="请选择"
            clearable
            :httpFn="jyzsz_getTableList"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[{ id: row.groupId, tname: row.groupName }]"
            @change="(val, data) => handleRowGroupChange(row, val, data)"
          />
        </template>
      </ShowTable>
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
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { ybqs_manualDistribution_ff } from "@/api/server/ybqs/ybqs.js";
const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const tableData = ref([]);
const batchGroup = ref("");

// 表格列定义
const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "appliedItems", label: "申请项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "groupId", label: "分发小组", minWidth: 200 }
];

// 批量选择小组
const handleBatchChange = (val, data) => {
  if (val) {
    // 批量设置所有行的分发小组
    tableData.value.forEach((row) => {
      row.groupId = val;
      row.groupName = data.tname; // 同时保存组名用于 defaults
    });
    ElMessage.success(`已批量设置为：${data.tname}`);
  }
};

// 单行分发小组选择
const handleRowGroupChange = (row, val, data) => {
  if (data) {
    row.groupName = data.tname; // 保存组名用于 defaults
  }
};

// 打开弹窗
const open = (data = []) => {
  visible.value = true;
  batchGroup.value = "";

  // 初始化表格数据
  if (data && data.length > 0) {
    tableData.value = data.map((item) => ({
      labApplyId: item.labApplyId || item.id, // 使用labApplyId字段
      barCode: item.barCode || "",
      appliedItems: item.appliedItems || "",
      sampleTypeName: item.sampleTypeName || "",
      groupId: "", // 分发小组ID
      groupName: "" // 分发小组名称
    }));
  } else {
    // 使用Mock数据
    tableData.value = [
      {
        labApplyId: 1,
        barCode: "20231132132",
        appliedItems: "凝血四项",
        sampleTypeName: "血浆",
        groupId: "",
        groupName: ""
      },
      {
        labApplyId: 2,
        barCode: "20231131231",
        appliedItems: "肝功五项",
        sampleTypeName: "血浆",
        groupId: "",
        groupName: ""
      },
      {
        labApplyId: 3,
        barCode: "20231130987",
        appliedItems: "尿常规",
        sampleTypeName: "尿液",
        groupId: "",
        groupName: ""
      }
    ];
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
  batchGroup.value = "";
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
