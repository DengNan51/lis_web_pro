<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 质控项目质控规则
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 上部：质控项目表格 -->
    <div class="flex-1 min-h-0 border-b pb-3">
      <ShowTable ref="topTableRef" class="flex-1" :columns="topColumns" :pagination-is-show="true" :highlight-current-row="true" :get-list-api="getQcItemsApi" @handleCurrentChange="handleCurrentChange">
        <!-- 质控类型 -->
        <template #qcType="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.qcType" placeholder="请选择" class="w-full" @change="handleQcTypeChange(row)">
            <el-option v-for="item in qcTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <span v-else>{{ qcTypeOptions.find((item) => item.value === row.qcType)?.label }}</span>
        </template>

        <!-- 设定cv -->
        <template #setCvValue="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.setCvValue" type="number" placeholder="请输入" />
          <span v-else>{{ row.setCvValue }}</span>
        </template>

        <!-- 允许cv -->
        <template #calculatedCv="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.calculatedCv" type="number" placeholder="请输入" />
          <span v-else>{{ row.calculatedCv }}</span>
        </template>

        <!-- 均值偏移达标率 -->
        <template #deviationStandardRate="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.deviationStandardRate" placeholder="请输入" />
          <span v-else>{{ row.deviationStandardRate }}</span>
        </template>

        <!-- 是否使用 -->
        <template #isUsed="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.isUsed" placeholder="请选择" class="w-full" @change="handleIsUsedChange(row)">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
          <span v-else>{{ row.isUsedName }}</span>
        </template>

        <!-- 允许TEa -->
        <template #calculatedTEa="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.calculatedTEa" placeholder="请输入" />
          <span v-else>{{ row.calculatedTEa }}</span>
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
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md min-h-0 flex flex-col overflow-hidden">
        <div class="text-sm font-semibold mb-3">已选规则</div>
        <div class="flex-1 min-h-0">
          <template v-if="selectedItem && selectedItem.id">
            <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :pagination-is-show="false" :get-list-api="getSelectedRulesApi">
              <!-- 是否默认 -->
              <!-- <template #isDefault="{ row }">
                <el-radio-group v-model="row.isDefault" @change="handleSetDefault(row, 'left')">
                  <el-radio :value="1">是</el-radio>
                </el-radio-group>
              </template> -->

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
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md min-h-0 flex flex-col overflow-hidden">
        <div class="text-sm font-semibold mb-3">可选规则</div>
        <div class="flex-1 min-h-0">
          <template v-if="selectedItem && selectedItem.id">
            <ShowTable ref="rightTableRef" class="flex-1" :columns="rightColumns" :pagination-is-show="false" :get-list-api="getAvailableRulesApi">
              <!-- 是否默认 -->
              <!-- <template #isDefault="{ row }">
                <el-radio-group v-model="row.isDefault" @change="handleSetDefault(row, 'right')">
                  <el-radio :value="1">是</el-radio>
                </el-radio-group>
              </template> -->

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
import { ref, watch, onMounted, nextTick } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import {
  yqzkw_getProjectList, //质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物id分页查询项目
  yqzkw_addRule, //加入
  yqzkw_deleteRule, //移除
  yqzkw_getProjectById, //根据仪器质控物项目ID分页查询质控规则列表
  yqzkw_getAvailableRulesApi//下面右侧规则列表
} from "@/api/server/zk/Zkjcsjwh.js";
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
  { label: "靶值标准差", value: "0" },
  { label: "定性", value: "1" }
]);

// 上部质控项目表格列配置
const topColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", width: 100 },
  { prop: "qcType", label: "质控类型", width: 140 },
  { prop: "setCvValue", label: "设定cv(%)", width: 100 }
  // { prop: "calculatedCv", label: "允许cv", width: 100 },
  // { prop: "deviationStandardRate", label: "均值偏移达标率", width: 160 },
  // { prop: "isUsed", label: "是否使用", width: 120 },
  // { prop: "calculatedTEa", label: "允许TEa", width: 100 },
  // { prop: "operate", label: "操作", width: 100, fixed: "right", align: "center" }
];

// 左侧已选规则列配置
const leftColumns = [
  { prop: "isDefault", label: "是否默认", width: 100, format: (row) => (row.isDefault === 1 ? "是" : "否") },
  { prop: "ruleName", label: "规则名称", minWidth: 140 },
  { prop: "ruleDescription", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 80, fixed: "right", align: "center" }
];

// 右侧可选规则组列配置
const rightColumns = [
  { prop: "isDefault", label: "是否默认", width: 100, format: (row) => (row.isDefault === 1 ? "是" : "否") },
  { prop: "groupName", label: "规则组名称", minWidth: 140 },
  { prop: "groupDescription", label: "规则组说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "operate", label: "操作", width: 80, fixed: "right", align: "center" }
];

/**
 * 获取上方质控项目列表
 */
const getQcItemsApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const res = await yqzkw_getProjectList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    instQcMatId: props.selectedId
  });

  // 添加 editFlag 字段
  if (res?.data?.records) {
    res.data.records = res.data.records.map((item) => ({
      ...item,
      editFlag: true
    }));
  }

  return res;
};

/**
 * 获取已选规则列表
 * 根据选中的质控项目ID查询
 */
const getSelectedRulesApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: [], total: 0 };
  }

  const res = await yqzkw_getProjectById({ instQcMatItemId: selectedItem.value.id });

  // 将数据转换为分页格式
  if (res?.data) {
    return {
      code: res.code,
      data: {
        records: res.data,
        total: res.data.length
      }
    };
  }

  return { code: 200, data: { records: [], total: 0 } };
};

/**
 * 获取可选规则列表（质控规则组）
 * 根据选中的质控项目ID查询
 */
const getAvailableRulesApi = async (params) => {
  if (!selectedItem.value || !selectedItem.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }
console.log('getAvailableRulesApi', selectedItem.value,selectedItem.value.id);
  // 查询所有质控规则组
  const res = await yqzkw_getAvailableRulesApi({
    instQcMatItemId: selectedItem.value.id
  });

  return res;
};

/**
 * 上方表格行点击事件
 * 选中行后，刷新下方两个表格
 */
const handleCurrentChange = async (row) => {
  selectedItem.value = row;
  console.log("top-id", row.id);
  await nextTick();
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

    ElMessage.success(`已设置为${row.isDefault === 1 ? "默认" : "非默认"}规则`);
    // 刷新表格
    if (tableType === "left") {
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

    const res = await yqzkw_addRule({
      instQcMatItemId: selectedItem.value.id,
      ruleGroupId: row.id
    });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success(`规则组“${row.ruleName || row.groupName}”已加入`);
      refreshBothTables();
    }
  } catch (e) {
    console.error(e);
    // ElMessage.error("加入失败");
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

    const res = await yqzkw_deleteRule({
      instQcMatItemId: selectedItem.value.id,
      ruleGroupId: row.id
    });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success(`规则组“${row.ruleName || row.groupName}”已移除`);
      refreshBothTables();
    }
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
