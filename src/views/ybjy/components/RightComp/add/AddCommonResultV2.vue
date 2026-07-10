<template>
  <div class="h-full flex flex-col overflow-hidden bg-white border border-[#e5e6eb] rounded-md">
    <div class="border-b border-[#e5e6eb] flex items-center justify-between">
      <div class="font-semibold text-sm">{{ title }}</div>
      <el-button type="primary" @click="handleOpenDialog">新增项目</el-button>
    </div>
    <div class="flex-1 overflow-auto mt-2">
      <div v-if="tableData.length" class="flex flex-col gap-3">
        <div v-for="(row, index) in tableData" :key="row.outerId || row.id || index" class="result-item border border-[#e5e6eb] rounded-md px-3 py-3 bg-white">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <!-- 标题按项目名称展示，内容只保留报告值 -->
              <div class="result-item__title text-sm font-semibold text-[#303133]">
                {{ getItemTitle(row) }}
              </div>
              <div class="mt-2">
                <el-autocomplete
                  v-model="row.resultValue"
                  :fetch-suggestions="(queryString, cb) => getResultPhraseSuggestions(queryString, cb, row)"
                  :trigger-on-focus="true"
                  clearable
                  placeholder="请输入"
                />
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <el-button link type="primary" :disabled="index == 0" @click="handleMoveRow(index, 'up')">上移</el-button>
              <el-button link type="primary" :disabled="index == tableData.length - 1" @click="handleMoveRow(index, 'down')">下移</el-button>
              <el-button link type="danger" @click="handleDeleteRow(index)">删除</el-button>
            </div>
          </div>
        </div>
      </div>
      <el-empty v-else description="暂无数据" />
    </div>

    <DialogGroupItemsV2 ref="dialogRef" :group-id="groupId" :group-type="groupType" @confirm="handleConfirmItems" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import DialogGroupItemsV2 from "./DialogGroupItemsV2.vue";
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

// 结果项标题：优先项目名，缺失时回退组合项目名
const getItemTitle = (row) => {
  if (row?.tname) return row.tname;
  return row?.groupItemName || "";
};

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

<style scoped lang="scss">
.result-item__title {
  line-height: 20px;
  word-break: break-all;
}
</style>
