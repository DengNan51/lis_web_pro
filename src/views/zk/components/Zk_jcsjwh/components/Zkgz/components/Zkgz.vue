<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 10:00:00
 * @Description: 质控规则页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden gap-3">
    <!-- 上部：质控规则组列表 -->
    <div class="flex-[1] border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleAddRule" :icon="Plus">新增</el-button>
        <el-button type="danger" plain @click="handleDeleteRule" :disabled="!selectedRule || !selectedRule.id">删除</el-button>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="ruleTableRef" class="flex-1" :columns="ruleColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getRuleListApi" @handleCurrentChange="onRuleRowClick">
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleEditRule(row)">编辑</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_zkgz ref="dialogRef" @refresh="refreshRuleTable" />

    <!-- 下部：选中规则组包含的基本质控规则 -->
    <div class="flex-[1] border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
      <div class="text-[#333] text-[14px] font-semibold mb-[12px]">
        {{ selectedRule ? `${selectedRule.groupName} 包含的基本质控规则` : '请选择质控规则组' }}
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="rulesTableRef" class="flex-1" :columns="rulesColumns" :pagination-is-show="false" :get-list-api="getRulesListApi" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_zkgz from "./Dialog_add_zkgz.vue";

import { 
  zkgz_getRuleGroupList,//上面表格数据
  zkgz_deleteRuleGroup,//删除
 } from "@/api/server/zk/Zkjcsjwh.js";
const ruleTableRef = ref();
const rulesTableRef = ref();
const dialogRef = ref(); // 新增/编辑弹框引用
const selectedRule = ref(null);

// 质控规则组列配置
const ruleColumns = [
  { prop: "groupName", label: "质控规则组名称", minWidth: 180, showOverflowTooltip: true },
  { prop: "groupRuleStatus", label: "质控类型", width: 120, format: (row) => {
    const map = { 0: "警告", 1: "失控" };
    return map[row.groupRuleStatus] || "-";
  }},
  { prop: "isDefault", label: "是否默认", width: 100, format: (row) => row.isDefault === 1 ? "是" : "否" },
  { prop: "groupDescription", label: "说明", minWidth: 200, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 基本质控规则列配置（rules数组）
const rulesColumns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleDescription", label: "规则说明", minWidth: 200, showOverflowTooltip: true }
];


/**
 * 获取质控规则组列表
 */
const getRuleListApi = async (params) => {
  const res = await zkgz_getRuleGroupList();
  return res;
};

/**
 * 获取选中规则组的基本质控规则列表
 */
const getRulesListApi = async (params) => {
  if (!selectedRule.value || !selectedRule.value.rules) {
    return { code: 200, data: selectedRule.value?.rules || [] };
  }
  // 直接返回选中规则组的 rules 数组
  return { code: 200, data: selectedRule.value.rules || [] };
};


/**
 * 刷新质控规则组表格
 */
const refreshRuleTable = async (reset = false) => {
  await ruleTableRef.value?.getList({}, reset);
  // 默认选中第一行
  if (ruleTableRef.value?.tableData?.length > 0) {
    ruleTableRef.value?.elTableRef?.setCurrentRow(ruleTableRef.value?.tableData?.[0]);
    selectedRule.value = ruleTableRef.value?.tableData?.[0];
    refreshRulesTable(true);
  } else {
    selectedRule.value = null;
  }
};

/**
 * 刷新基本质控规则表格
 */
const refreshRulesTable = (reset = false) => {
  rulesTableRef.value?.getList({}, reset);
};

/**
 * 质控规则组行点击事件
 */
const onRuleRowClick = (row) => {
  selectedRule.value = row;
  // 刷新下方表格
  refreshRulesTable(true);
};

/**
 * 新增质控规则
 */
const handleAddRule = () => {
  dialogRef.value?.open();
};

/**
 * 编辑质控规则
 */
const handleEditRule = (row) => {
  dialogRef.value?.open(row);
};

/**
 * 删除质控规则组
 */
const handleDeleteRule = async () => {
  if (!selectedRule.value || !selectedRule.value.id) return;

  try {
    await ElMessageBox.confirm(`是否确定删除质控规则【${selectedRule.value.groupName}】？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await zkgz_deleteRuleGroup({ id: selectedRule.value.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      selectedRule.value = null;
      refreshRuleTable(true);
    }
  } catch (e) {
    // 用户取消
  }
};


onMounted(() => {
  // 刷新质控规则表格
  refreshRuleTable(true);
});
</script>

<style scoped lang="scss"></style>
