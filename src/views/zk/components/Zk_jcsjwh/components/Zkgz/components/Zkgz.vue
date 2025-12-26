<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 10:00:00
 * @Description: 质控规则页签
-->
<template>
  <div class="h-full w-full flex overflow-hidden gap-3">
    <!-- 左侧区域 -->
    <div class="flex-1 h-full overflow-hidden flex flex-col gap-3 p-[12px] px-[0]">
      <!-- 上部：质控规则列表 -->
      <div class="flex-[2] border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 mb-[12px]">
          <el-button type="primary" @click="handleAddRule" :icon="Plus" :disabled="isAdding">新增</el-button>
          <el-button type="success" @click="handleSaveRule" :disabled="!canSave">保存</el-button>
          <el-button type="danger" plain @click="handleDeleteRule" :disabled="!selectedRule || !selectedRule.id || isAdding">删除</el-button>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable 
            ref="ruleTableRef" 
            class="flex-1" 
            :columns="ruleColumns" 
            :highlight-current-row="true"
            :pagination-is-show="true" 
            :get-list-api="getRuleListApi"
            @handleCurrentChange="onRuleRowClick"
          >
            <template #ruleName="{ row }">
              <el-input v-if="row._isEditing" v-model="row.ruleName" placeholder="请输入规则名称" />
              <span v-else>{{ row.ruleName }}</span>
            </template>
            <template #ruleCode="{ row }">
              <el-input v-if="row._isEditing" v-model="row.ruleCode" placeholder="请输入规则编号" />
              <span v-else>{{ row.ruleCode }}</span>
            </template>
            <template #remark="{ row }">
              <el-input v-if="row._isEditing" v-model="row.remark" placeholder="请输入说明" />
              <span v-else>{{ row.remark || '-' }}</span>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 下部：已选择的基本质控规则 -->
      <div class="flex-1 border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold =">已选择的基本质控规则</div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable 
            ref="selectedTableRef" 
            class="flex-1" 
            :columns="selectedColumns" 
            :pagination-is-show="true" 
            :get-list-api="getSelectedListApi"
          >
            <template #operate="{ row }">
              <el-button link size="small" type="danger" @click="handleRemove(row)">移除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- 右侧：未选择的基本质控规则 -->
    <div class="h-full w-[40vw] border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] px-[0]">
      <div class="flex items-center px-1 pb-3">
        <div class="flex-1 text-[#333] text-[14px] font-semibold leading-[32px]">未选择的基本质控规则</div>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable 
          ref="unselectedTableRef" 
          class="flex-1" 
          :columns="unselectedColumns" 
          :pagination-is-show="true" 
          :get-list-api="getUnselectedListApi"
        >
          <template #operate="{ row }">
            <el-button link size="small" type="primary" @click="handleAdd(row)">加入</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const ruleTableRef = ref();
const selectedTableRef = ref();
const unselectedTableRef = ref();
const selectedRule = ref(null);
const isAdding = ref(false);
const editingRow = ref(null);

// 质控规则列配置
const ruleColumns = [
  { prop: "ruleName", label: "质控规则名称", minWidth: 180, showOverflowTooltip: true },
  { prop: "ruleCode", label: "质控规则编号", minWidth: 140 },
  { prop: "remark", label: "说明", minWidth: 200, showOverflowTooltip: true }
];

// 已选择的基本质控规则列配置
const selectedColumns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleCode", label: "规则编号", width: 140 },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 未选择的基本质控规则列配置
const unselectedColumns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleCode", label: "规则编号", width: 140 },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 是否可以保存
const canSave = computed(() => {
  return isAdding.value || (selectedRule.value && selectedRule.value._isEditing);
});

/**
 * 获取质控规则列表（Mock）
 */
const getRuleListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, ruleName: "1-2S", ruleCode: "1-2S", remark: "" },
        { id: 2, ruleName: "1-3S/2-2S/R-4S", ruleCode: "1-3S/2-2S/R-4S", remark: "" },
        { id: 3, ruleName: "自定义规则1", ruleCode: "CUSTOM-001", remark: "自定义质控规则" }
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
        1: [
          { id: 1, ruleName: "1-2S", ruleCode: "1-2S", ruleDesc: "2个标准差警告规则" }
        ],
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
        const selectedIds = {
          1: [1],
          2: [1, 2, 4],
          3: []
        }[selectedRule.value.id] || [];

        mockData = allRules.filter(item => !selectedIds.includes(item.id));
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
const refreshRuleTable = (reset = false) => {
  ruleTableRef.value?.getList({}, reset);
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
  if (isAdding.value) {
    ElMessage.warning("请先保存新增的规则");
    return;
  }
  if (editingRow.value && editingRow.value._isEditing) {
    ElMessage.warning("请先保存正在编辑的规则");
    return;
  }
  selectedRule.value = row;
  // 刷新下方两个表格
  refreshSelectedTable(true);
  refreshUnselectedTable(true);
};

/**
 * 新增质控规则
 */
const handleAddRule = () => {
  if (isAdding.value) {
    ElMessage.warning("已有新增记录，请先保存");
    return;
  }

  // 取消表格高亮
  ruleTableRef.value?.elTableRef?.setCurrentRow();
  selectedRule.value = null;

  // 创建新行并标记为编辑状态
  const newRow = {
    id: null,
    ruleName: "",
    ruleCode: "",
    remark: "",
    _isEditing: true,
    _isNew: true
  };

  // 将新行插入表格数据
  const currentData = ruleTableRef.value?.tableData || [];
  ruleTableRef.value.tableData = [newRow, ...currentData];
  
  isAdding.value = true;
  editingRow.value = newRow;
};

/**
 * 保存质控规则
 */
const handleSaveRule = async () => {
  const rowToSave = editingRow.value || selectedRule.value;
  
  if (!rowToSave) {
    ElMessage.warning("请选择要保存的规则");
    return;
  }

  if (!rowToSave.ruleName?.trim()) {
    ElMessage.warning("请输入规则名称");
    return;
  }

  if (!rowToSave.ruleCode?.trim()) {
    ElMessage.warning("请输入规则编号");
    return;
  }

  try {
    // TODO: 调用保存接口
    // const payload = {
    //   id: rowToSave.id,
    //   ruleName: rowToSave.ruleName,
    //   ruleCode: rowToSave.ruleCode,
    //   remark: rowToSave.remark
    // };
    // await saveRuleApi(payload);

    ElMessage.success("保存成功");
    
    // 重置状态
    isAdding.value = false;
    editingRow.value = null;
    if (rowToSave._isEditing) {
      rowToSave._isEditing = false;
    }
    
    // 刷新表格
    refreshRuleTable();
  } catch (e) {
    console.error(e);
  }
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
  
  // 等待表格加载后自动选中第一行
  setTimeout(() => {
    const firstRow = ruleTableRef.value?.tableData?.[0];
    if (firstRow) {
      ruleTableRef.value?.elTableRef?.setCurrentRow(firstRow);
      onRuleRowClick(firstRow);
    }
  }, 500);
});
</script>

<style scoped lang="scss"></style>
