<template>
  <el-dialog v-model="visible" title="批量微生物结果" width="80%" :close-on-click-modal="false" @close="handleClose">
    <div class="flex gap-3" style="height: 780px">
      <div class="w-[740px] flex flex-col gap-3">
        <div class="border border-[#e5e6eb]">
          <div class="px-3 py-2 flex items-center justify-between bg-[#f5f7fa]">
            <span class="font-semibold">已选检验单</span>
            <el-button type="danger" plain :disabled="chosenSelection.length == 0" @click="handleRemoveChosen">移除</el-button>
          </div>
          <div class="h-[250px]">
            <ShowTable
              ref="chosenTableRef"
              :columns="sampleColumns"
              :data="chosenList"
              :pagination-is-show="false"
              :index-type="true"
              :is-show-selection="true"
              :selection-width="42"
              :highlight-current-row="false"
              :row-click-to-select="true"
              @handleSelectionChange="handleChosenSelectionChange"
              @handleRowClick="handleChosenRowClick"
            />
          </div>
        </div>

        <div class="border border-[#e5e6eb] flex-1 flex flex-col">
          <div class="px-3 py-2 bg-[#f5f7fa] font-semibold">检验中样本列表</div>
          <div class="px-3 py-2 border-b border-[#e5e6eb] flex items-center gap-2 flex-wrap">
            <span>检验日期:</span>
            <el-date-picker v-model="queryForm.dateRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY/MM/DD" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[250px]" />
            <span>样本号</span>
            <el-input v-model="queryForm.sampleNoStart" class="!w-[80px]" />
            <span>—</span>
            <el-input v-model="queryForm.sampleNoEnd" class="!w-[80px]" />
            <div>
              <el-button type="primary" @click="handleCandidateQuery">查询</el-button>
              <el-button type="primary" :disabled="candidateSelection.length == 0" @click="handleAddChosen">添加</el-button>
            </div>
          </div>
          <div class="flex-1">
            <ShowTable
              ref="candidateTableRef"
              :columns="sampleColumns"
              :get-list-api="getCandidateListApi"
              :is-loading="true"
              :pagination-is-show="false"
              :index-type="true"
              :is-show-selection="true"
              :selection-width="42"
              :highlight-current-row="false"
              :row-click-to-select="true"
              @handleSelectionChange="handleCandidateSelectionChange"
            />
          </div>
        </div>
      </div>

      <div class="flex-1 border border-[#e5e6eb] flex flex-col min-w-0">
        <div class="py-2 border-b border-[#e5e6eb] flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-semibold">编辑微生物结果</span>
            <el-select v-model="selectedProcess" class="!w-[150px]">
              <el-option v-for="item in processOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>
        </div>

        <div v-if="!currentChosenRow" class="flex-1 flex items-center justify-center">
          <el-empty description="请先在左侧选择检验单" />
        </div>
        <div v-else class="flex-1 min-h-0 flex flex-col">
          <div class="text-[15px] font-semibold mb-2">{{ selectedProcess }}</div>
          <!--<KeepAlive>-->
          <component v-if="currentProcessComponent" class="flex-1" :is="currentProcessComponent" :group-id="props.groupId" :sample-rows="chosenSelection" @refresh="handleProcessRefresh" />
          <!--</KeepAlive>-->
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import { ybjy_left_ybxxTableList } from "@/api/server/ybjy/ybjy_left_yb.js";
import ProcessEditorTp from "./components/ProcessEditorTp.vue";
import ProcessEditorJz from "./components/ProcessEditorJz.vue";
import ProcessEditorJd from "./components/ProcessEditorJd.vue";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  }
});

const visible = ref(false);
const groupName = ref("");
const selectedSamples = ref([]);
const chosenList = ref([]);
const chosenSelection = ref([]);
const currentChosenRow = ref(null);
const chosenTableRef = ref(null);
const candidateSelection = ref([]);
const candidateTableRef = ref(null);
const selectedProcess = ref("涂片");
const processOptions = ref(["涂片", "接种", "鉴定"]);
const currentGroupGraphicType = ref("");
const processOptionsMap = {
  1: ["涂片", "接种", "鉴定"],
  3: ["涂片"],
  4: ["接种", "鉴定"],
  5: ["接种", "鉴定"]
};
// 右侧编辑区按流程名动态切换组件
const processComponentMap = {
  涂片: ProcessEditorTp,
  接种: ProcessEditorJz,
  鉴定: ProcessEditorJd
};
const currentProcessComponent = computed(() => processComponentMap[selectedProcess.value]);

// 根据接口返回的小组流程类型，生成流程下拉可选项
const getProcessOptionsByType = (type) => {
  const mappedOptions = processOptionsMap[String(type)];
  if (Array.isArray(mappedOptions) && mappedOptions.length > 0) return mappedOptions;
  return [];
};

// 按外层传入的小组界面类型刷新流程下拉
const refreshProcessOptions = async () => {
  if (!props.groupId || !currentGroupGraphicType.value) {
    processOptions.value = [];
    selectedProcess.value = "";
    return;
  }
  const nextOptions = getProcessOptionsByType(currentGroupGraphicType.value);
  processOptions.value = nextOptions;
  selectedProcess.value = nextOptions[0] || "";
};

const statusMap = {
  1: "检验中",
  2: "检验确认",
  3: "初审",
  4: "审核"
};

const sampleColumns = computed(() => [
  { prop: "checkDate", label: "检验日期", minWidth: 90 },
  { prop: "sampleNo", label: "样本号", minWidth: 80 },
  {
    prop: "status",
    label: "状态",
    minWidth: 90,
    format: (row) => statusMap[row.status] || ""
  },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "itemName", label: "申请项目", minWidth: 140, showOverflowTooltip: true },
  { prop: "barCode", label: "条码号", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 120, showOverflowTooltip: true }
]);

// 生成查询表单默认值
const createDefaultQueryForm = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return {
    dateRange: [today, today],
    sampleNoStart: "",
    sampleNoEnd: ""
  };
};
const queryForm = ref(createDefaultQueryForm());

const buildKeyword = () => {
  // 样本号查询支持起止区间、单值两种输入
  if (queryForm.value.sampleNoStart && queryForm.value.sampleNoEnd) return `${queryForm.value.sampleNoStart}-${queryForm.value.sampleNoEnd}`;
  if (queryForm.value.sampleNoStart) return `${queryForm.value.sampleNoStart}`;
  if (queryForm.value.sampleNoEnd) return `${queryForm.value.sampleNoEnd}`;
  return "";
};

const getCandidateQueryParams = (params = {}) => {
  return {
    ...params,
    // 这里按当前 curl 的查询结构请求检验中样本列表
    keyword: buildKeyword(),
    queryType: 1,
    fuzzy: 0,
    sampleStatus: [1],
    timeType: 1,
    startTime: queryForm.value.dateRange?.[0] || "",
    endTime: queryForm.value.dateRange?.[1] || "",
    groupId: props.groupId,
    sort: 1
  };
};

const getCandidateListApi = async (params = {}) => {
  if (!props.groupId) return { code: 0, data: [] };
  const res = await ybjy_left_ybxxTableList(getCandidateQueryParams(params));
  return res?.code == 0 || res?.code == 200 ? { ...res, data: Array.isArray(res?.data) ? res.data : [] } : { ...res, data: [] };
};

const handleCandidateQuery = async () => {
  await nextTick();
  await candidateTableRef.value?.getList(getCandidateQueryParams(), true);
};

const handleChosenSelectionChange = (rows) => {
  chosenSelection.value = rows;
};

const handleCandidateSelectionChange = (rows) => {
  candidateSelection.value = rows;
};

const handleChosenRowClick = (row) => {
  if (!row) return;
  currentChosenRow.value = row;
};

const syncChosenCurrentRow = async () => {
  await nextTick();
  // 同步 el-table 当前行，保证界面高亮和业务选中行一致
  chosenTableRef.value?.elTableRef?.setCurrentRow(currentChosenRow.value || null);
};

const handleRemoveChosen = () => {
  if (chosenSelection.value.length == 0) return;
  // 已选检验单移除后，同步维护当前编辑行
  const removeIds = new Set(chosenSelection.value.map((item) => item.id));
  chosenList.value = chosenList.value.filter((item) => !removeIds.has(item.id));
  chosenSelection.value = [];
  if (!currentChosenRow.value || removeIds.has(currentChosenRow.value.id)) {
    currentChosenRow.value = chosenList.value[0] || null;
  }
  syncChosenCurrentRow();
};

const handleAddChosen = () => {
  if (candidateSelection.value.length == 0) return;
  // 以 id 去重，避免同一检验单重复加入已选列表
  const selectedMap = new Map(chosenList.value.map((item) => [item.id, item]));
  const toAdd = candidateSelection.value.filter((item) => !selectedMap.has(item.id));
  if (toAdd.length == 0) {
    ElMessage.warning("所选样本已在已选检验单中");
    return;
  }
  chosenList.value = chosenList.value.concat(toAdd.map((item) => ({ ...item })));
  if (!currentChosenRow.value && chosenList.value.length > 0) {
    currentChosenRow.value = chosenList.value[0];
  }
  syncChosenCurrentRow();
};

const handleProcessRefresh = () => {
  emits("refresh");
};

// 重置弹窗内的选择与查询条件
const resetState = () => {
  chosenSelection.value = [];
  candidateSelection.value = [];
  selectedSamples.value = [];
  chosenList.value = [];
  currentChosenRow.value = null;
  queryForm.value = createDefaultQueryForm();
};

const open = async (data, objProps = {}) => {
  // 弹窗打开时重建“已选检验单”并触发左侧候选表查询
  visible.value = true;
  resetState();
  currentGroupGraphicType.value = objProps?.graphicType || "";
  await refreshProcessOptions();
  selectedSamples.value = Array.isArray(data) ? data : [];
  chosenList.value = selectedSamples.value.map((item) => ({ ...item }));
  groupName.value = objProps?.groupName || "";
  currentChosenRow.value = chosenList.value[0] || null;
  await syncChosenCurrentRow();
  await handleCandidateQuery();
};

const handleClose = () => {
  visible.value = false;
  resetState();
  chosenTableRef.value?.elTableRef?.setCurrentRow(null);
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
