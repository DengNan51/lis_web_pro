<template>
  <div class="h-full flex flex-col overflow-hidden bg-white border border-[#e5e6eb] rounded-md">
    <div class="border-b border-[#e5e6eb] flex items-center justify-between">
      <div class="font-semibold text-sm">{{ title }}</div>
      <el-button type="primary" @click="handleOpenDialog">新增项目</el-button>
    </div>
    <div class="flex-1 overflow-hidden mt-2">
      <el-table :data="tableData" border height="100%" class="w-full">
        <template v-if="groupType != 2">
          <el-table-column type="index" width="60" label="序号" />
          <el-table-column prop="groupItemName" label="组合项目" min-width="120" show-overflow-tooltip />
          <el-table-column prop="tname" label="检测项目" min-width="130" show-overflow-tooltip />
          <el-table-column prop="nameShort" label="简称" width="80" show-overflow-tooltip />
          <el-table-column prop="resultValue" label="报告值" min-width="100">
            <template #default="{ row }">
              <el-autocomplete
                v-model="row.resultValue"
                :fetch-suggestions="(queryString, cb) => getResultPhraseSuggestions(queryString, cb, row)"
                :trigger-on-focus="true"
                clearable
                placeholder="请输入"
              />
            </template>
          </el-table-column>
          <el-table-column prop="resultStatus" label="结果状态" width="80">
            <template #default="{ row }">
              <span>{{ row.resultStatus }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultUnit" label="结果单位" width="80">
            <template #default="{ row }">
              <span>{{ row.resultUnit }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="referenceRange" label="参考范围" min-width="120">
            <template #default="{ row }">
              <span>{{ row.referenceRange }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="originalValue" label="原始值" min-width="100">
            <template #default="{ row }">
              <span>{{ row.originalValue }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="instrumentName" label="检验仪器" width="100">
            <template #default="{ row }">
              <span>{{ row.instrumentName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="historyResult" label="历史结果" min-width="120">
            <template #default="{ row }">
              <span>{{ row.historyResult }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="criticalRange" label="危急值范围" min-width="120">
            <template #default="{ row }">
              <span>{{ row.criticalRange }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultDescription" label="结果说明" min-width="150">
            <template #default="{ row }">
              <el-select v-model="row.resultDescription" filterable allow-create default-first-option :reserve-keyword="false" clearable placeholder="请选择/输入">
                <el-option v-for="(item, index) in row.itemPhrase || []" :key="index" :label="item" :value="item" />
              </el-select>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column type="index" width="60" label="序号" />
          <el-table-column prop="tname" label="检验项目" min-width="130" show-overflow-tooltip />
          <el-table-column prop="nameShort" label="简称" width="80" show-overflow-tooltip />
          <el-table-column prop="resultValue" label="报告值" min-width="100">
            <template #default="{ row }">
              <el-autocomplete
                v-model="row.resultValue"
                :fetch-suggestions="(queryString, cb) => getResultPhraseSuggestions(queryString, cb, row)"
                :trigger-on-focus="true"
                clearable
                placeholder="请输入"
              />
            </template>
          </el-table-column>
          <el-table-column prop="instrumentName" label="检验仪器" width="100">
            <template #default="{ row }">
              <span>{{ row.instrumentName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultDescription" label="结果说明" min-width="150">
            <template #default="{ row }">
              <el-input v-model="row.resultDescription" placeholder="请输入" />
            </template>
          </el-table-column>
        </template>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ $index }">
            <el-button link type="primary" :disabled="$index == 0" @click="handleMoveRow($index, 'up')">上移</el-button>
            <el-button link type="primary" :disabled="$index == tableData.length - 1" @click="handleMoveRow($index, 'down')">下移</el-button>
            <el-button link type="danger" @click="handleDeleteRow($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <DialogGroupItems ref="dialogRef" :group-id="groupId" :group-type="groupType" @confirm="handleConfirmItems" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import DialogGroupItems from "./DialogGroupItems.vue";
import { ybjy_ty_ybjg_analyzeRef } from "@/api/server/ybjy/ybjy_right_ljz";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  title: {
    type: String,
    default: "一般结果"
  },
  sampleDataGetter: {
    type: Function,
    default: null
  }
});

const dialogRef = ref();
const tableData = ref([]);

// 根据当前行结果短语生成报告值自动补全建议
const getResultPhraseSuggestions = (queryString, cb, row) => {
  const phraseList = Array.isArray(row?.resultPhrase) ? row.resultPhrase : [];
  const keyword = queryString ? queryString.toLowerCase() : "";
  const list = phraseList
    .filter((item) => item && (!keyword || item.toLowerCase().includes(keyword)))
    .map((item) => ({ value: item }));
  cb(list);
};

// 打开项目选择弹框
const handleOpenDialog = () => {
  dialogRef.value?.open();
};

// 合并前端选择的项目后，直接按左侧样本信息分析参考值并替换表格
const handleConfirmItems = async (rows = []) => {
  const sampleResult = await props.sampleDataGetter?.();
  if (!sampleResult?.success) {
    ElMessage.warning(sampleResult?.error || "请正确填写表单");
    return;
  }

  const nextTableData = tableData.value.map((item) => ({ ...item }));
  // 统一按外层项目 id 去重
  const ids = new Set(nextTableData.map((item) => item.outerId).filter((id) => id));
  let duplicateCount = 0;
  for (let i = 0; i < rows?.length; i++) {
    const id = rows?.[i]?.outerId;
    if (ids.has(id)) {
      duplicateCount += 1;
      continue;
    }
    ids.add(id);
    nextTableData.push({ ...rows[i] });
  }

  // itemIds 统一取外层项目 id
  const itemIds = nextTableData.map((item) => item.outerId).filter((id) => id);
  if (itemIds.length == 0) {
    tableData.value = nextTableData;
    return;
  }

  const res = await ybjy_ty_ybjg_analyzeRef({
    itemIds,
    testGroupId: props.groupId,
    age: sampleResult.data.age,
    ageUnit: sampleResult.data.ageUnit,
    sex: sampleResult.data.patientSex,
    sampleType: sampleResult.data.sampleType
  });

  if (res.code != 200) {
    ElMessage.warning(res.message || "项目参考值分析失败");
    return;
  }

  tableData.value = res.data || [];
  if (duplicateCount > 0) {
    ElMessage.warning(`有${duplicateCount}个重复项目，已自动跳过`);
  }
};

// 删除一行
const handleDeleteRow = (index) => {
  tableData.value.splice(index, 1);
};

// 调整行顺序
const handleMoveRow = (index, direction) => {
  // 计算目标索引
  const targetIndex = direction == "up" ? index - 1 : index + 1;
  const currentRow = tableData.value[index];
  tableData.value.splice(index, 1);
  tableData.value.splice(targetIndex, 0, currentRow);
};

// 导出新增态结果数据
const getSubmitPayload = () => {
  return tableData.value.map((item) => {
    return {
      ...item,
      id: null,
      itemId: item.id,
      itemName: item.tname,
      itemShortName: item.nameShort
    };
  });
};

defineExpose({
  getSubmitPayload
});
</script>
