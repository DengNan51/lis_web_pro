<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 10:00:00
 * @Description: 质控规则页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden gap-3">
    <!-- 上部：质控规则列表 -->
    <div class="flex-[1] border border-[#e5e6eb] rounded-md flex flex-col min-h-0 pt-[12px]">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleAddRule" :icon="Plus">新增</el-button>
        <el-button type="danger" plain @click="handleDeleteRule" :disabled="!selectedRule || !selectedRule.id">删除</el-button>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="ruleTableRef" class="flex-1" :columns="ruleColumns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getRuleListApi" @handleCurrentChange="onRuleRowClick">
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleEditRule(row)">编辑</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 新增/编辑弹框 -->
    <Dialog_add_zkgz ref="dialogRef" @refresh="refreshRuleTable" />

    <!-- 下部：左右两个表格并排 -->
    <div class="flex-1 flex gap-3 min-h-0">
      <!-- 左侧：已选择的基本质控规则 -->
      <div class="flex-1 border border-[#e5e6eb] rounded-md flex flex-col min-h-0 ">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">已选择的基本质控规则</div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="selectedTableRef" class="flex-1" :columns="selectedColumns" :pagination-is-show="true" :get-list-api="getSelectedListApi" @handleRowDblClick="handleRemove">
            <template #operate="{ row }">
              <el-button link size="small" type="danger" @click="handleRemove(row)">移除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：未选择的基本质控规则 -->
      <div class="flex-1 border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">未选择的基本质控规则</div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="unselectedTableRef" class="flex-1" :columns="unselectedColumns" :pagination-is-show="true" :get-list-api="getUnselectedListApi" @handleRowDblClick="handleAdd">
            <template #operate="{ row }">
              <el-button link size="small" type="primary" @click="handleAdd(row)">加入</el-button>
            </template>
          </ShowTable>
        </div>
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

const ruleTableRef = ref();
const selectedTableRef = ref();
const unselectedTableRef = ref();
const dialogRef = ref(); // 新增/编辑弹框引用
const selectedRule = ref(null);

// 质控规则列配置
const ruleColumns = [
  { prop: "ruleName", label: "质控规则名称", minWidth: 180, showOverflowTooltip: true },
  { prop: "ruleType", label: "质控类型", minWidth: 140 },
  { prop: "isDefault", label: "是否默认", width: 100, format: (row) => row.isDefault === 1 ? "是" : "否" },
  { prop: "remark", label: "说明", minWidth: 200, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 已选择的基本质控规则列配置
const selectedColumns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 未选择的基本质控规则列配置
const unselectedColumns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];


/**
 * 获取质控规则列表（Mock）
 */
const getRuleListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, ruleName: "1-2S", ruleType: "警告", isDefault: 1, remark: "2个标准差警告规则" },
        { id: 2, ruleName: "1-3S/2-2S/R-4S", ruleType: "失控", isDefault: 0, remark: "多规则组合" },
        { id: 3, ruleName: "自定义规则1", ruleType: "自定义", isDefault: 0, remark: "自定义质控规则" }
      ];

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 获取已选择的基本质控规则列表（Mock）
 */
const getSelectedListApi = async (params) => {
  if (!selectedRule.value || !selectedRule.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 根据不同规则返回不同的已选择数据
      const mockDataMap = {
        1: [{ id: 1, ruleName: "1-2S", ruleCode: "1-2S", ruleDesc: "2个标准差警告规则" }],
        2: [
          { id: 1, ruleName: "1-3S", ruleCode: "1-3S", ruleDesc: "3个标准差失控规则" },
          { id: 2, ruleName: "2-2S", ruleCode: "2-2S", ruleDesc: "连续2点超出2个标准差" },
          { id: 4, ruleName: "R-4S", ruleCode: "R-4S", ruleDesc: "极差超过4个标准差" }
        ],
        3: []
      };

      const mockData = mockDataMap[selectedRule.value.id] || [];

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 获取未选择的基本质控规则列表（Mock）
 */
const getUnselectedListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 所有基本质控规则
      const allRules = [
        { id: 1, ruleName: "1-2S", ruleCode: "1-2S", ruleDesc: "2个标准差警告规则" },
        { id: 2, ruleName: "2-2S", ruleCode: "2-2S", ruleDesc: "连续2点超出2个标准差" },
        { id: 3, ruleName: "1-3S", ruleCode: "1-3S", ruleDesc: "3个标准差失控规则" },
        { id: 4, ruleName: "R-4S", ruleCode: "R-4S", ruleDesc: "极差超过4个标准差" },
        { id: 5, ruleName: "4-1S", ruleCode: "4-1S", ruleDesc: "连续4点超出1个标准差" },
        { id: 6, ruleName: "10X", ruleCode: "10X", ruleDesc: "连续10点在均值一侧" }
      ];

      // 如果选中了规则，过滤掉已选择的
      let mockData = allRules;
      if (selectedRule.value && selectedRule.value.id) {
        const selectedIds =
          {
            1: [1],
            2: [1, 2, 4],
            3: []
          }[selectedRule.value.id] || [];

        mockData = allRules.filter((item) => !selectedIds.includes(item.id));
      }

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 刷新质控规则表格
 */
const refreshRuleTable = async (reset = false) => {
  await ruleTableRef.value?.getList({}, reset);
  //默认选中第一行
  if (ruleTableRef.value?.tableData?.length > 0) {
    ruleTableRef.value?.elTableRef?.setCurrentRow(ruleTableRef.value?.tableData?.[0]);
    selectedRule.value = ruleTableRef.value?.tableData?.[0];
  }
};

/**
 * 刷新已选择表格
 */
const refreshSelectedTable = (reset = false) => {
  selectedTableRef.value?.getList({ ruleId: selectedRule.value?.id }, reset);
};

/**
 * 刷新未选择表格
 */
const refreshUnselectedTable = (reset = false) => {
  unselectedTableRef.value?.getList({ ruleId: selectedRule.value?.id }, reset);
};

/**
 * 刷新所有表格
 */
const refreshAllTables = () => {
  refreshRuleTable();
  refreshSelectedTable(true);
  refreshUnselectedTable(true);
};

/**
 * 质控规则行点击事件
 */
const onRuleRowClick = (row) => {
  selectedRule.value = row;
  // 刷新下方两个表格
  refreshSelectedTable(true);
  refreshUnselectedTable(true);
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
 * 删除质控规则
 */
const handleDeleteRule = async () => {
  if (!selectedRule.value || !selectedRule.value.id) return;

  try {
    await ElMessageBox.confirm("确认删除当前质控规则？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // await deleteRuleApi({ id: selectedRule.value.id });

    ElMessage.success("删除成功");
    selectedRule.value = null;
    refreshRuleTable();
    refreshSelectedTable(true);
    refreshUnselectedTable(true);
  } catch (e) {
    // 用户取消
  }
};

/**
 * 加入基本质控规则
 */
const handleAdd = async (row) => {
  if (!selectedRule.value || !selectedRule.value.id) {
    ElMessage.warning("请先选择质控规则");
    return;
  }

  try {
    // TODO: 调用加入接口
    // await addRuleRelationApi({
    //   ruleId: selectedRule.value.id,
    //   basicRuleId: row.id
    // });

    ElMessage.success("加入成功");
    // 刷新三个表格
    refreshAllTables();
  } catch (e) {
    console.error(e);
  }
};

/**
 * 移除基本质控规则
 */
const handleRemove = async (row) => {
  if (!selectedRule.value || !selectedRule.value.id) return;

  try {
    await ElMessageBox.confirm("确认移除该基本质控规则？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用移除接口
    // await removeRuleRelationApi({
    //   ruleId: selectedRule.value.id,
    //   basicRuleId: row.id
    // });

    ElMessage.success("移除成功");
    // 刷新三个表格
    refreshAllTables();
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
