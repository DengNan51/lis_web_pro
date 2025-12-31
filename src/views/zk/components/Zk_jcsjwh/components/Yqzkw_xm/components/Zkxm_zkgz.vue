<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 质控项目质控规则
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 上部：质控项目表格 -->
    <div class="flex-1 min-h-0 border-b pb-3">
      <ShowTable 
        ref="topTableRef" 
        class="flex-1" 
        :columns="topColumns" 
        :pagination-is-show="true" 
        :highlight-current-row="true"
        :get-list-api="getQcItemsApi"
        @handleCurrentChange="handleCurrentChange"
      >
        <!-- 质控类型 -->
        <template #qcType="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.qcType" placeholder="请选择" class="w-full" @change="handleQcTypeChange(row)">
            <el-option v-for="item in qcTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <span v-else>{{ row.qcTypeName || "-" }}</span>
        </template>

        <!-- 设定cv -->
        <template #selectedCv="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.selectedCv" type="number" placeholder="请输入" />
          <span v-else>{{ row.selectedCv || "-" }}</span>
        </template>

        <!-- 允许cv -->
        <template #calculatedCv="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.calculatedCv" type="number" placeholder="请输入" />
          <span v-else>{{ row.calculatedCv || "-" }}</span>
        </template>

        <!-- 均值偏移达标率 -->
        <template #deviationStandardRate="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.deviationStandardRate" placeholder="请输入" />
          <span v-else>{{ row.deviationStandardRate || "-" }}</span>
        </template>

        <!-- 是否使用 -->
        <template #isUsed="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.isUsed" placeholder="请选择" class="w-full" @change="handleIsUsedChange(row)">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
          <span v-else>{{ row.isUsedName || "-" }}</span>
        </template>

        <!-- 允许TEa -->
        <template #calculatedTEa="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.calculatedTEa" placeholder="请输入" />
          <span v-else>{{ row.calculatedTEa || "-" }}</span>
        </template>

        <!-- 操作 -->
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="handleEdit(row)" v-if="row.editFlag">编辑</el-button>
          <el-button link size="small" type="primary" @click="handleSave(row)" v-else>保存</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 下部：左右分栏 - 已选规则 和 可选规则 -->
    <div class="flex-1 flex gap-[12px] overflow-hidden">
      <!-- 左侧：已选规则 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md min-h-0 flex flex-col overflow-hidden p-3">
        <div class="text-sm font-semibold mb-3">已选规则</div>
        <div class="flex-1 min-h-0">
          <template v-if="selectedItem && selectedItem.id">
            <ShowTable 
              ref="leftTableRef" 
              class="flex-1" 
              :columns="leftColumns" 
              :pagination-is-show="true" 
              :get-list-api="getSelectedRulesApi"
            >
              <!-- 是否默认 -->
              <template #isDefault="{ row }">
                <el-radio-group v-model="row.isDefault" @change="handleSetDefault(row, 'left')">
                  <el-radio :value="1">是</el-radio>
                </el-radio-group>
              </template>

              <!-- 操作 -->
              <template #operate="{ row }">
                <el-button link size="small" type="danger" @click="handleRemoveRule(row)">移除</el-button>
              </template>
            </ShowTable>
          </template>
          <el-empty v-else description="请先选择上方质控项目" :image-size="80" />
        </div>
      </div>

      <!-- 右侧：可选规则 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md min-h-0 flex flex-col overflow-hidden p-3">
        <div class="text-sm font-semibold mb-3">可选规则</div>
        <div class="flex-1 min-h-0">
          <template v-if="selectedItem && selectedItem.id">
            <ShowTable 
              ref="rightTableRef" 
              class="flex-1" 
              :columns="rightColumns" 
              :pagination-is-show="true" 
              :get-list-api="getAvailableRulesApi"
            >
              <!-- 是否默认 -->
              <template #isDefault="{ row }">
                <el-radio-group v-model="row.isDefault" @change="handleSetDefault(row, 'right')">
                  <el-radio :value="1">是</el-radio>
                </el-radio-group>
              </template>

              <!-- 操作 -->
              <template #operate="{ row }">
                <el-button link size="small" type="primary" @click="handleAddRule(row)">加入</el-button>
              </template>
            </ShowTable>
          </template>
          <el-empty v-else description="请先选择上方质控项目" :image-size="80" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const topTableRef = ref(null);
const leftTableRef = ref(null);
const rightTableRef = ref(null);
const selectedItem = ref(null); // 当前选中的质控项目

// 质控类型选项
const qcTypeOptions = ref([
  { label: "靶值标准差", value: "1" },
  { label: "定性", value: "2" }
]);

// 上部质控项目表格列配置
const topColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", width: 100 },
  { prop: "qcType", label: "质控类型", width: 140 },
  { prop: "selectedCv", label: "设定cv", width: 100 },
  // { prop: "calculatedCv", label: "允许cv", width: 100 },
  // { prop: "deviationStandardRate", label: "均值偏移达标率", width: 160 },
  // { prop: "isUsed", label: "是否使用", width: 120 },
  // { prop: "calculatedTEa", label: "允许TEa", width: 100 },
  // { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 左侧已选规则列配置
const leftColumns = [
  { prop: "isDefault", label: "是否默认", width: 100 },
  { prop: "ruleName", label: "规则名称", minWidth: 140 },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 80, fixed: "right", align: "center" }
];

// 右侧可选规则列配置
const rightColumns = [
  { prop: "isDefault", label: "是否默认", width: 100 },
  { prop: "ruleName", label: "规则名称", minWidth: 140 },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 80, fixed: "right", align: "center" }
];

/**
 * 获取上方质控项目列表（Mock）
 */
const getQcItemsApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          itemName: "白细胞",
          itemShortName: "WBC",
          qcType: "1",
          qcTypeName: "靶值标准差",
          selectedCv: "5",
          calculatedCv: "10",
          deviationStandardRate: "±15%",
          isUsed: 1,
          isUsedName: "是",
          calculatedTEa: "±15%",
          editFlag: true
        },
        {
          id: 2,
          itemName: "红细胞",
          itemShortName: "RBC",
          qcType: "1",
          qcTypeName: "靶值标准差",
          selectedCv: "8",
          calculatedCv: "12",
          deviationStandardRate: "±10%",
          isUsed: 1,
          isUsedName: "是",
          calculatedTEa: "±20%",
          editFlag: true
        },
        {
          id: 3,
          itemName: "血红蛋白",
          itemShortName: "HGB",
          qcType: "2",
          qcTypeName: "定性",
          selectedCv: "6",
          calculatedCv: "11",
          deviationStandardRate: "±12%",
          isUsed: 0,
          isUsedName: "否",
          calculatedTEa: "±18%",
          editFlag: true
        },
        {
          id: 4,
          itemName: "血小板",
          itemShortName: "PLT",
          qcType: "1",
          qcTypeName: "靶值标准差",
          selectedCv: "7",
          calculatedCv: "13",
          deviationStandardRate: "±14%",
          isUsed: 1,
          isUsedName: "是",
          calculatedTEa: "±16%",
          editFlag: true
        }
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
 * 获取已选规则列表（Mock）
 * 根据选中的质控项目ID查询
 */
const getSelectedRulesApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 根据不同项目返回不同的已选规则
      const mockDataMap = {
        1: [ // 白细胞
          {
            id: 101,
            isDefault: 1,
            ruleName: "1-2S",
            ruleDesc: "一个质控结果超出均值±2s控制限"
          },
          {
            id: 102,
            isDefault: 0,
            ruleName: "1-3S/2-2S/R-4S",
            ruleDesc: "复合规则：1-3S或2-2S或R-4S"
          }
        ],
        2: [ // 红细胞
          {
            id: 201,
            isDefault: 1,
            ruleName: "1-3S/2-2S/R-4S",
            ruleDesc: "复合规则：1-3S或2-2S或R-4S"
          }
        ],
        3: [ // 血红蛋白
          {
            id: 301,
            isDefault: 1,
            ruleName: "2-2S",
            ruleDesc: "连续两个质控结果超出同侧均值±2s控制限"
          },
          {
            id: 302,
            isDefault: 0,
            ruleName: "4-1S",
            ruleDesc: "连续4个质控结果超出同侧均值±1s控制限"
          }
        ],
        4: [ // 血小板
          {
            id: 401,
            isDefault: 1,
            ruleName: "1-2S",
            ruleDesc: "一个质控结果超出均值±2s控制限"
          }
        ]
      };

      const itemId = selectedItem.value.id;
      const mockData = mockDataMap[itemId] || [];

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
 * 获取可选规则列表（Mock）
 * 根据选中的质控项目ID查询，排除已选规则
 */
const getAvailableRulesApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 所有可选规则
      const allRules = [
        {
          id: 1,
          isDefault: 0,
          ruleName: "1-2S",
          ruleDesc: "一个质控结果超出均值±2s控制限"
        },
        {
          id: 2,
          isDefault: 0,
          ruleName: "1-3S/2-2S/R-4S",
          ruleDesc: "复合规则：1-3S或2-2S或R-4S"
        },
        {
          id: 3,
          isDefault: 0,
          ruleName: "2-2S",
          ruleDesc: "连续两个质控结果超出同侧均值±2s控制限"
        },
        {
          id: 4,
          isDefault: 0,
          ruleName: "R-4S",
          ruleDesc: "一个批内两个质控结果的差值超过4s"
        },
        {
          id: 5,
          isDefault: 0,
          ruleName: "4-1S",
          ruleDesc: "连续4个质控结果超出同侧均值±1s控制限"
        },
        {
          id: 6,
          isDefault: 0,
          ruleName: "10-X",
          ruleDesc: "连续10个质控结果落在均值的同一侧"
        },
        {
          id: 7,
          isDefault: 0,
          ruleName: "7T",
          ruleDesc: "连续7个质控结果呈现递增或递减趋势"
        },
        {
          id: 8,
          isDefault: 0,
          ruleName: "9X",
          ruleDesc: "连续9个质控结果落在均值同一侧的±1s范围内"
        }
      ];

      // 根据不同项目，已选规则的ID不同，这里模拟排除逻辑
      const selectedRuleIdsMap = {
        1: [101, 102], // 对应规则 1-2S 和 1-3S/2-2S/R-4S (id: 1, 2)
        2: [201],      // 对应规则 1-3S/2-2S/R-4S (id: 2)
        3: [301, 302], // 对应规则 2-2S 和 4-1S (id: 3, 5)
        4: [401]       // 对应规则 1-2S (id: 1)
      };

      const itemId = selectedItem.value.id;
      const selectedRuleIds = selectedRuleIdsMap[itemId] || [];
      
      // 模拟排除逻辑：根据已选规则的原始ID来过滤
      const selectedRuleNames = [];
      if (itemId === 1) selectedRuleNames.push("1-2S", "1-3S/2-2S/R-4S");
      if (itemId === 2) selectedRuleNames.push("1-3S/2-2S/R-4S");
      if (itemId === 3) selectedRuleNames.push("2-2S", "4-1S");
      if (itemId === 4) selectedRuleNames.push("1-2S");

      const mockData = allRules.filter(rule => !selectedRuleNames.includes(rule.ruleName));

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
 * 上方表格行点击事件
 * 选中行后，刷新下方两个表格
 */
const handleCurrentChange = (row) => {
  selectedItem.value = row;
  if (row && row.id) {
    refreshBothTables();
  }
};

/**
 * 质控类型变化
 */
const handleQcTypeChange = (row) => {
  const selectedOption = qcTypeOptions.value.find((item) => item.value === row.qcType);
  if (selectedOption) {
    row.qcTypeName = selectedOption.label;
  }
};

/**
 * 是否使用变化
 */
const handleIsUsedChange = (row) => {
  row.isUsedName = row.isUsed === 1 ? "是" : "否";
};

/**
 * 编辑行
 */
const handleEdit = (row) => {
  // 如果存在未保存的提示先保存
  if (topTableRef.value?.tableData?.some((item) => !item.editFlag)) {
    ElMessage.warning("请先保存未保存的数据");
    return;
  }
  row.editFlag = false; // 进入编辑模式
};

/**
 * 保存行
 */
const handleSave = async (row) => {
  try {
    // 表单验证
    if (!row.qcType) {
      ElMessage.warning("请选择质控类型");
      return;
    }

    // TODO: 调用保存接口
    // await api.saveQcItem({ zkwId: props.selectedId, itemId: row.id, ...row });

    ElMessage.success("保存成功");
    row.editFlag = true; // 返回只读模式
  } catch (e) {
    console.error(e);
    ElMessage.error("保存失败");
  }
};

/**
 * 设置默认规则
 */
const handleSetDefault = async (row, tableType) => {
  try {
    // TODO: 调用接口设置默认规则
    // await api.setDefaultRule({
    //   zkwId: props.selectedId,
    //   itemId: selectedItem.value.id,
    //   ruleId: row.id,
    //   isDefault: row.isDefault
    // });

    ElMessage.success(`已设置为${row.isDefault === 1 ? '默认' : '非默认'}规则`);
    // 刷新表格
    if (tableType === 'left') {
      leftTableRef.value?.getList({}, true);
    } else {
      rightTableRef.value?.getList({}, true);
    }
  } catch (e) {
    console.error(e);
    ElMessage.error("设置失败");
  }
};

/**
 * 刷新下方两个表格
 */
const refreshBothTables = () => {
  if (leftTableRef.value) {
    leftTableRef.value?.getList({ itemId: selectedItem.value?.id }, true);
  }
  if (rightTableRef.value) {
    rightTableRef.value?.getList({ itemId: selectedItem.value?.id }, true);
  }
};

/**
 * 刷新上方表格
 */
const refreshTopTable = () => {
  topTableRef.value?.getList({}, true);
};

/**
 * 加入规则
 */
const handleAddRule = async (row) => {
  try {
    if (!selectedItem.value || !selectedItem.value.id) {
      ElMessage.warning("请先选择质控项目");
      return;
    }

    // TODO: 调用加入接口
    // await api.addRule({
    //   zkwId: props.selectedId,
    //   itemId: selectedItem.value.id,
    //   ruleId: row.id
    // });

    ElMessage.success(`规则"${row.ruleName}"已加入`);
    refreshBothTables();
  } catch (e) {
    console.error(e);
    ElMessage.error("加入失败");
  }
};

/**
 * 移除规则
 */
const handleRemoveRule = async (row) => {
  try {
    if (!selectedItem.value || !selectedItem.value.id) {
      ElMessage.warning("请先选择质控项目");
      return;
    }

    // TODO: 调用移除接口
    // await api.removeRule({
    //   zkwId: props.selectedId,
    //   itemId: selectedItem.value.id,
    //   ruleId: row.id
    // });

    ElMessage.success(`规则"${row.ruleName}"已移除`);
    refreshBothTables();
  } catch (e) {
    console.error(e);
    ElMessage.error("移除失败");
  }
};

/**
 * 监听 selectedId 变化，刷新上方表格
 */
watch(
  () => props.selectedId,
  (newId) => {
    if (newId) {
      refreshTopTable();
      // 清空选中项
      selectedItem.value = null;
    }
  },
  { immediate: true }
);
onMounted(() => {
  refreshTopTable();
});
</script>

<style scoped></style>
