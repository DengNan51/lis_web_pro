<template>
  <div class="h-full flex flex-col overflow-hidden bg-white border border-[#e5e6eb] rounded-md">
    <div class="border-b border-[#e5e6eb] flex items-center justify-between">
      <div class="font-semibold text-sm">{{ title }}</div>
      <div class="flex items-center gap-2">
        <el-button type="primary" plain @click="handleOpenTemplateQuote">模板引用</el-button>
        <el-button type="primary" plain @click="handleOpenTemplateManage">模板维护</el-button>
        <el-button type="primary" @click="handleOpenDialog">新增项目</el-button>
        <el-button type="danger" plain :disabled="!currentRow" @click="handleDeleteRow(0)">删除</el-button>
      </div>
    </div>
    <div class="flex-1 overflow-hidden">
      <div v-if="currentRow" class="h-full flex flex-col overflow-hidden">
        <div class="font-semibold mb-[8px]">{{ currentTitle }}</div>
        <el-input
          v-model="currentResultValue"
          type="textarea"
          :autosize="false"
          resize="none"
          placeholder="请输入报告值"
          class="flex-1 add-common-result-large-input"
        />
      </div>
      <el-empty v-else description="暂无数据" />
    </div>

    <DialogGroupItemsV2 ref="dialogRef" :group-id="groupId" :group-type="groupType" @confirm="handleConfirmItems" />
    <DialogYbjgTemplateQuote ref="dialogTemplateQuoteRef" @select="handleTemplateQuoteSelect" />
    <DialogYbjgTemplateManage ref="dialogTemplateManageRef" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import DialogGroupItemsV2 from "./DialogGroupItemsV2.vue";
import DialogYbjgTemplateQuote from "../components/wsw/Dialog_ybjg_template_quote.vue";
import DialogYbjgTemplateManage from "../components/wsw/Dialog_ybjg_template_manage.vue";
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
const dialogTemplateQuoteRef = ref();
const dialogTemplateManageRef = ref();
const tableData = ref([]);

// 当前界面只展示第一条结果，数据提交仍复用原数组结构
const currentRow = computed(() => {
  return tableData.value[0] || null;
});

// 当前结果标题：优先项目名，缺失时回退组合项目名
const currentTitle = computed(() => {
  if (!currentRow.value) {
    return "";
  }
  return getItemTitle(currentRow.value);
});

// 当前结果输入值，直接映射第一条数据的报告值
const currentResultValue = computed({
  get: () => {
    return currentRow.value?.resultValue || "";
  },
  set: (value) => {
    if (!currentRow.value) {
      return;
    }
    currentRow.value.resultValue = value;
  }
});

// 结果项标题：优先项目名，缺失时回退组合项目名
const getItemTitle = (row) => {
  if (row?.tname) return row.tname;
  return row?.groupItemName || "";
};

// 打开项目选择弹框
const handleOpenDialog = () => {
  dialogRef.value?.open();
};

// 查询当前样本表单数据，供模板弹窗复用
const getTemplateSampleData = async () => {
  const sampleResult = await props.sampleDataGetter?.();
  if (sampleResult?.success) {
    return sampleResult.data || null;
  }
  return null;
};

// 打开模板引用弹框
const handleOpenTemplateQuote = async () => {
  const sampleData = await getTemplateSampleData();
  dialogTemplateQuoteRef.value?.open(sampleData, props.groupId);
};

// 打开模板维护弹框
const handleOpenTemplateManage = async () => {
  const sampleData = await getTemplateSampleData();
  dialogTemplateManageRef.value?.open(sampleData, props.groupId);
};

// 模板引用后回填到当前第一条结果
const handleTemplateQuoteSelect = (item) => {
  if (!currentRow.value) {
    ElMessage.warning("请先新增项目");
    return;
  }
  const insertText = item?.label || "";
  if (!insertText) {
    return;
  }
  const currentValue = currentRow.value.resultValue || "";
  currentRow.value.resultValue = currentValue ? `${currentValue}\n${insertText}` : insertText;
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

// 删除当前结果
const handleDeleteRow = (index) => {
  tableData.value.splice(index, 1);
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
.add-common-result-large-input {
  height: 100%;
}

.add-common-result-large-input :deep(.el-textarea) {
  height: 100%;
}

.add-common-result-large-input :deep(.el-textarea__inner) {
  height: 100%;
  min-height: 100%;
}
</style>
