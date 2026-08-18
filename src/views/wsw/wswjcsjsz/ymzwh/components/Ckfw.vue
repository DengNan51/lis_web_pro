<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 顶部：微生物列表 -->
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="microbeQuery.keyword" placeholder="请输入你需要搜索的微生物名称" clearable @change="refreshMicrobe(true)" @keyup.enter="refreshMicrobe(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="primary" @click="relateMicrobe">关联微生物</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="microbeRef" :columns="microbeColumns" :get-list-api="getMicrobeList" :pagination-is-show="true" :highlight-current-row="true" @handleRowClick="handleMicrobeRowClick" />
    </div>

    <!-- 分页间距 -->
    <div class="py-[6px]" />

    <!-- 下部：参考范围维护 -->
    <div class="flex items-center justify-between pb-2">
      <div class="flex gap-2 items-center">
        <el-input v-model="refQuery.keyword" placeholder="请输入你需要搜索微生物、抗生素" clearable @keyup.enter="refreshRef(true)" class="w-[250px]" />
        <!-- 是否指定微生物 -->
        <el-select v-model="refQuery.isSpecifyMicrobe" class="w-[120px]" placeholder="请选择" :empty-values="[null, undefined]" :value-on-clear="null" clearable>
          <el-option v-for="s in selectOptions.isSpecifyMicrobeOptions" :key="s.value" :label="s.name" :value="s.value" />
        </el-select>
        <!-- 试验类型 -->
        <el-select v-model="refQuery.experimentalType" class="w-[120px]" placeholder="请选择" clearable>
          <el-option v-for="s in fixedDicts.ExperimentalTypeEnum" :key="s.value" :label="s.name" :value="s.value" />
        </el-select>
        <!-- 样本类型 -->
        <el-select v-model="refQuery.sampleType" class="w-[140px]" placeholder="请选择" clearable :empty-values="[null, undefined]" :value-on-clear="null">
          <el-option v-for="s in dicts.sample_type" :key="s.value" :label="s.name" :value="s.value" />
        </el-select>
        <!-- 查询按钮 -->
        <el-button type="primary" @click="refreshRef(true)">查询</el-button>
        <!-- 重置按钮 -->
        <el-button @click="initFunc">重置</el-button>
      </div>
    </div>
    <div class="flex gap-2 items-center mb-[12px]">
      <el-button type="primary" @click="saveRef">保存</el-button>
      <el-button type="primary" @click="relateAtb">关联抗生素</el-button>
    </div>
    <div class="flex-[2] min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="refRef" class="h-full" :columns="refColumns" :get-list-api="getRefList" :pagination-is-show="true" :page-size="50" :isLoading="true">
        <!-- 表头全选复选框 -->
        <template #useFlag-header>
          <div class="flex items-center justify-center gap-[4px]">
            <el-checkbox :model-value="getHeaderCheckStatus('useFlag').allChecked" :indeterminate="getHeaderCheckStatus('useFlag').indeterminate" @change="(val) => handleHeaderCheckChange('useFlag', val)" />
            <span>是否使用</span>
          </div>
        </template>
        <template #defaultUseFlag-header>
          <div class="flex items-center justify-center gap-[4px]">
            <el-checkbox :model-value="getHeaderCheckStatus('defaultUseFlag').allChecked" :indeterminate="getHeaderCheckStatus('defaultUseFlag').indeterminate" @change="(val) => handleHeaderCheckChange('defaultUseFlag', val)" />
            <span>默认采用</span>
          </div>
        </template>
        <template #reportFlag-header>
          <div class="flex items-center justify-center gap-[4px]">
            <el-checkbox :model-value="getHeaderCheckStatus('reportFlag').allChecked" :indeterminate="getHeaderCheckStatus('reportFlag').indeterminate" @change="(val) => handleHeaderCheckChange('reportFlag', val)" />
            <span>是否报告</span>
          </div>
        </template>
        <!-- 复选框插槽（列顺序靠前：是否使用 / 默认采用 / 是否报告） -->
        <template #useFlag="{ row }">
          <el-checkbox v-model="row.useFlag" :true-value="1" :false-value="0" />
        </template>
        <template #defaultUseFlag="{ row }">
          <el-checkbox v-model="row.defaultUseFlag" :true-value="1" :false-value="0" />
        </template>
        <template #reportFlag="{ row }">
          <el-checkbox v-model="row.reportFlag" :true-value="1" :false-value="0" />
        </template>
        <!-- 下拉选择插槽 -->
        <!-- 微生物 -->
        <template #microbeId="{ row }">
          <searchSelectVal
            v-model="row.microbeId"
            placeholder="请选择"
            clearable
            class="w-[120px] max-w-full"
            :httpFn="wswwh_getTableList"
            :sendData="{ status: 1, drugSensitiveGroup: props.selectedId }"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            size="small"
            :includeKeyword="true"
            :defaults="[{ id: row.microbeId, tname: row.microbeName }]"
            @change="(val, data) => { row.microbeName = data ? data.tname : '' }"
          />
        </template>
        <!-- 药敏实验类型 -->
        <template #experimentalTypeName="{ row }">
          <el-input v-model="row.experimentalTypeName" size="small" disabled />
        </template>
        <!-- 抗生素名称 -->
        <template #antibioticName="{ row }">
          <el-input v-model="row.antibioticName" size="small" disabled />
        </template>
        <!-- 样本类型 -->
        <template #sampleType="{ row }">
          <el-select v-model="row.sampleType" class="w-full" size="small" clearable>
            <el-option v-for="s in dicts.sample_type" :key="s.value" :label="s.name" :value="s.value" />
          </el-select>
        </template>
        <!-- 敏感结果级别 -->
        <template #sensitiveResultLevel="{ row }">
          <el-select v-model="row.sensitiveResultLevel" class="w-full" size="small" clearable>
            <el-option v-for="s in fixedDicts.WarningLevelEnum" :key="s.value" :label="s.name" :value="s.value" />
          </el-select>
        </template>
        <!-- 抗生素耐药结果级别 -->
        <template #resistantResultLevel="{ row }">
          <el-select v-model="row.resistantResultLevel" class="w-full" size="small" clearable>
            <el-option v-for="s in fixedDicts.WarningLevelEnum" :key="s.value" :label="s.name" :value="s.value" />
          </el-select>
        </template>
        <!-- 中间结果级别 -->
        <template #intermeResultLevel="{ row }">
          <el-select v-model="row.intermeResultLevel" class="w-full" size="small" clearable>
            <el-option v-for="s in fixedDicts.WarningLevelEnum" :key="s.value" :label="s.name" :value="s.value" />
          </el-select>
        </template>

        <!-- 文本输入框插槽 -->
        <template #resultUnit="{ row }">
          <el-input v-model="row.resultUnit" size="small" />
        </template>
        <template #reportGroup="{ row }">
          <el-input v-model="row.reportGroup" size="small" />
        </template>
        <!-- 参考显示低值/参考显示高值：暂时不用，先整列注释（包含列配置与插槽） -->
        <!--
        <template #refShowLow="{ row }">
          <el-input v-model="row.refShowLow" size="small" />
        </template>
        <template #refShowHigh="{ row }">
          <el-input v-model="row.refShowHigh" size="small" />
        </template>
        -->
        <template #refLow="{ row }">
          <el-input v-model="row.refLow" size="small" @blur="() => validateRefLowHigh(row, 'low')" />
        </template>
        <template #refHigh="{ row }">
          <el-input v-model="row.refHigh" size="small" @blur="() => validateRefLowHigh(row, 'high')" />
        </template>
        <template #refRange="{ row }">
          <el-input v-model="row.refRange" size="small" />
        </template>
        <template #sensitiveReplace="{ row }">
          <el-input v-model="row.sensitiveReplace" size="small" />
        </template>
        <template #sensitiveResult="{ row }">
          <el-input v-model="row.sensitiveResult" size="small" />
        </template>
        <template #resistantReplace="{ row }">
          <el-input v-model="row.resistantReplace" size="small" />
        </template>
        <template #resistantResult="{ row }">
          <el-input v-model="row.resistantResult" size="small" />
        </template>
        <template #intermeReplace="{ row }">
          <el-input v-model="row.intermeReplace" size="small" />
        </template>
        <template #intermeResult="{ row }">
          <el-input v-model="row.intermeResult" size="small" />
        </template>
        <template #sensitiveResultRemark="{ row }">
          <el-input v-model="row.sensitiveResultRemark" size="small" />
        </template>
        <template #resistantResultRemark="{ row }">
          <el-input v-model="row.resistantResultRemark" size="small" />
        </template>
        <template #intermeResultRemark="{ row }">
          <el-input v-model="row.intermeResultRemark" size="small" />
        </template>
        <template #sddReplace="{ row }">
          <el-input v-model="row.sddReplace" size="small" />
        </template>
      </ShowTable>
    </div>
    <!-- 关联微生物 -->
    <Dialog_glwsw ref="dialog_glwswRef" :selectedId="selectedId" :selectedName="props.leftTableItem?.tname" @save="refreshMicrobe(true)" />
    <!-- 关联抗生素 -->
    <Dialog_glkss ref="dialog_glkssRef" :selectedId="selectedId" :selectedName="props.leftTableItem?.tname" @save="refreshRef(true)" />
  </div>
</template>

<script setup>
import { reactive, ref, watch, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glwsw from "./Dialog_glwsw.vue";
import Dialog_glkss from "./Dialog_glkss.vue";
import { wswwh_getTableList, ymgzwh_ckfw_getTableList, ymgzwh_ckfw_save } from "@/api/server/wsw/wswjcsz/wswjcsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "ExperimentalTypeEnum", //试验类型
  "WarningLevelEnum" //中间结果级别
]);
const { dicts } = useDicts([
  "sample_type" //样本类型
]);
const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: null }
});
const dialog_glwswRef = ref(null);
const dialog_glkssRef = ref(null);
// 顶部微生物表
const microbeQuery = reactive({ keyword: "" });
const topWswRow = ref({}); //顶部微生物表选中行
const lastSelectedMicrobeId = ref(null); //记录上次选中的微生物ID，用于判断是否点击同一行
const microbeColumns = [
  { prop: "tname", label: "微生物名称", minWidth: 160 },
  { prop: "nameShort", label: "简称", width: 100 },
  { prop: "bacterialAttrName", label: "菌属", width: 120 },
  { prop: "gramType", label: "革兰氏染色类型", minWidth: 140 },
  { prop: "instrumentCode", label: "仪器代码", width: 120 },
  { prop: "whonetCode", label: "Whonet代码", width: 140 }
];

// 动态选项：根据是否选中微生物决定是否显示"当前选中微生物"
const selectOptions = computed(() => {
  const baseOptions = [
    { value: "", name: "全部" },
    { value: 0, name: "未指定微生物" },
    { value: 1, name: "已指定微生物" }
  ];

  // 只有选中了微生物时，才显示"当前选中微生物"选项
  if (topWswRow.value && topWswRow.value.id) {
    baseOptions.push({ value: 2, name: "当前选中微生物" });
  }

  return {
    isSpecifyMicrobeOptions: baseOptions
  };
});

const microbesDB = ref([]);

const microbeRef = ref();
const getMicrobeList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await wswwh_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: params?.keyword ?? microbeQuery.keyword ?? "",
    drugSensitiveGroup: props.selectedId
  });
  // 更新本地微生物列表用于下面的下拉选项
  microbesDB.value = res.data.records || [];
  return res;
};
const refreshMicrobe = (reset = false) => microbeRef.value?.getList({ keyword: microbeQuery.keyword }, reset);

// 微生物表格行点击事件
const handleMicrobeRowClick = (row, column, event) => {
  // 如果点击的是同一行，则取消选中
  if (row && lastSelectedMicrobeId.value === row.id) {
    topWswRow.value = {};
    lastSelectedMicrobeId.value = null;
    // 手动清除当前行高亮
    microbeRef.value?.elTableRef?.setCurrentRow(null);
  } else {
    // 选中新行
    topWswRow.value = row || {};
    lastSelectedMicrobeId.value = row?.id || null;
    // 手动设置当前行高亮
    microbeRef.value?.elTableRef?.setCurrentRow(row);
  }
};

const refQuery = reactive({
  keyword: "",
  isSpecifyMicrobe: "", //指定微生物类型
  experimentalType: null, //实验类型
  sampleType: null //样本类型
});
const editable = ref(true);
const isManualClearSelection = ref(false); // 标志位：是否是手动清空选中

const refColumns = [
  { prop: "useFlag", label: "是否使用", width: 100, align: "center" },
  { prop: "defaultUseFlag", label: "默认采用", width: 100, align: "center" },
  { prop: "reportFlag", label: "是否报告", width: 100, align: "center" },
  // 微生物名称列需要容纳下拉框完整宽度，避免被单元格裁剪
  { prop: "microbeId", label: "微生物名称", minWidth: 140 },
  { prop: "experimentalTypeName", label: "药敏实验类型", width: 102 },
  { prop: "antibioticName", label: "抗生素名称", minWidth: 118 },
  { prop: "sampleType", label: "样本类型", width: 108 },
  { prop: "resultUnit", label: "结果单位", width: 88 },
  { prop: "reportGroup", label: "报告组ABCU", width: 102 },
  // { prop: "refShowLow", label: "参考显示低值", width: 140 },
  // { prop: "refShowHigh", label: "参考显示高值", width: 140 },
  { prop: "refLow", label: "敏感值S", width: 96 },
  { prop: "refHigh", label: "耐药值R", width: 96 },
  { prop: "refRange", label: "参考范围", width: 150 },
  { prop: "sensitiveReplace", label: "S状态替换", width: 96 },
  { prop: "sensitiveResult", label: "S结果备注", width: 96 },
  { prop: "resistantReplace", label: "R状态替换", width: 96 },
  { prop: "resistantResult", label: "R结果备注", width: 96 },
  { prop: "intermeReplace", label: "I状态替换", width: 96 },
  { prop: "intermeResult", label: "I结果备注", width: 96 },
  { prop: "sensitiveResultLevel", label: "S结果警示级别", width: 112 },
  { prop: "sensitiveResultRemark", label: "S结果警示备注", width: 112 },
  { prop: "resistantResultLevel", label: "R结果警示级别", width: 112 },
  { prop: "resistantResultRemark", label: "R结果警示备注", width: 112 },
  { prop: "intermeResultLevel", label: "I结果警示级别", width: 112 },
  { prop: "intermeResultRemark", label: "I结果警示备注", width: 112 },
  { prop: "sddReplace", label: "SDD替换中介", width: 96 }
];

const refRef = ref();
// 读取指定列的表头状态（全选/半选/未选）
const getHeaderCheckStatus = (field) => {
  const rows = refRef.value?.tableData || [];
  if (!rows.length) {
    return { allChecked: false, indeterminate: false };
  }
  const checkedCount = rows.filter((row) => Number(row?.[field]) == 1).length;
  return {
    allChecked: checkedCount == rows.length,
    indeterminate: checkedCount > 0 && checkedCount < rows.length
  };
};

// 点击表头复选框后，批量设置当前表格数据的勾选值
const handleHeaderCheckChange = (field, checked) => {
  const rows = refRef.value?.tableData || [];
  rows.forEach((row) => {
    row[field] = checked ? 1 : 0;
  });
};

const getRefList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
  const res = await ymgzwh_ckfw_getTableList({
    pageNum: params?.currentPage || 1,
    // 参考范围表按默认 50 条/页分页
    pageSize: params?.pageSize || 50,
    keyword: params?.keyword ?? refQuery.keyword ?? "",
    sensitiveId: props.selectedId, //药敏组ID
    experimentalType: refQuery.experimentalType, //实验类型
    sampleType: refQuery.sampleType, //样本类型
    isSpecifyMicrobe: refQuery.isSpecifyMicrobe, //指定微生物类型
    microbeId: topWswRow.value?.id || "" //微生物ID
  });

  // 保持接口返回的勾选状态，不在前端覆盖 useFlag/defaultUseFlag/reportFlag

  return res;
};
const refreshRef = (reset = false) => {
  // 如果选择了"全部"，清空上面表格的选中状态
  if (refQuery.isSpecifyMicrobe === "") {
    isManualClearSelection.value = true; // 标记为手动清空
    topWswRow.value = {};
    lastSelectedMicrobeId.value = null;
    // 刷新微生物表格清除高亮
    setTimeout(() => {
      microbeRef.value?.getList({ keyword: microbeQuery.keyword }, false);
      isManualClearSelection.value = false; // 重置标志位
    }, 50);
  }

  refRef.value?.getList(
    {
      keyword: refQuery.keyword,
      experimentalType: refQuery.experimentalType,
      sampleType: refQuery.sampleType,
      isSpecifyMicrobe: refQuery.isSpecifyMicrobe,
      microbeId: topWswRow.value?.id || ""
    },
    reset
  );
};

// actions
const relateMicrobe = () => {
  dialog_glwswRef.value.openDialog();
};
const relateAtb = () => {
  dialog_glkssRef.value.openDialog(topWswRow.value);
};

// 将数字或 a/b 格式分数转换为可比较的数值
const parseMaybeNumber = (val) => {
  if (!val && typeof val != "number") return null;
  const text = String(val).trim();
  if (!text) return null;

  if (text.includes("/")) {
    const parts = text.split("/");
    if (parts.length != 2) return null;
    const numerator = Number(parts[0].trim());
    const denominator = Number(parts[1].trim());
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator == 0) {
      return null;
    }
    return numerator / denominator;
  }

  const num = Number(text);
  return Number.isFinite(num) ? num : null;
};

// 判断输入值是否为合法数字或 a/b 格式分数
const isValidRefValue = (val) => {
  if (!val && typeof val != "number") return true;
  return parseMaybeNumber(val) != null;
};

// 判断当前行是否为 K-B 法，K-B 法要求敏感值S大于耐药值R
const isKbType = (row) => row?.experimentalType == 2;

// 按实验类型生成参考范围显示文本
const buildRefRange = (row) => {
  const lowNum = parseMaybeNumber(row?.refLow);
  const highNum = parseMaybeNumber(row?.refHigh);
  if (lowNum == null && highNum == null) return "";
  if (lowNum == null) return isKbType(row) ? `R<=${row.refHigh}` : `R>=${row.refHigh}`;
  if (highNum == null) return isKbType(row) ? `S>=${row.refLow}` : `S<=${row.refLow}`;
  return isKbType(row) ? `S>=${row.refLow};R<=${row.refHigh}` : `S<=${row.refLow};R>=${row.refHigh}`;
};

const validateRefLowHigh = (row, changed) => {
  const currentField = changed == "high" ? "refHigh" : "refLow";
  if (!isValidRefValue(row?.[currentField])) {
    ElMessage.warning("请输入数字或 1/2 格式的分数");
    row[currentField] = "";
    return false;
  }

  const lowNum = parseMaybeNumber(row?.refLow);
  const highNum = parseMaybeNumber(row?.refHigh);
  // S/R 任意一个值合法时即可回显单侧参考范围，两项都有值时再校验大小关系
  if (lowNum == null || highNum == null) {
    row.refRange = buildRefRange(row);
    return true;
  }
  const isKb = isKbType(row);
  if ((isKb && lowNum > highNum) || (!isKb && highNum > lowNum)) {
    // 输入完成且校验通过时，立刻回显 S/R 范围
    row.refRange = buildRefRange(row);
    return true;
  }

  ElMessage.warning(isKb ? "K-B法：敏感值S必须大于耐药值R" : "MIC、ETest、稀释法：耐药值R必须大于敏感值S");
  if (changed === "high") {
    row.refHigh = "";
  } else {
    row.refLow = "";
  }
  return false;
};

const saveRef = async () => {
  if (!refRef.value.tableData || refRef.value.tableData.length === 0) {
    ElMessage.warning("没有数据可保存");
    return;
  }

  const invalidRow = (refRef.value.tableData || []).find((r) => {
    const lowNum = parseMaybeNumber(r?.refLow);
    const highNum = parseMaybeNumber(r?.refHigh);
    if (lowNum === null || highNum === null) return false;
    return isKbType(r) ? !(lowNum > highNum) : !(highNum > lowNum);
  });
  if (invalidRow) {
    ElMessage.warning(isKbType(invalidRow) ? "K-B法：敏感值S必须大于耐药值R" : "MIC、ETest、稀释法：耐药值R必须大于敏感值S");
    return;
  }

  // 当敏感值S(refLow)和耐药值R(refHigh)都存在，并且满足当前实验类型对应的大小关系时：
  // 参考范围(refRange)保存时自动拼为图片要求的 S/R 显示格式
  // (refRef.value.tableData || []).forEach((r) => {
  //   const lowNum = parseMaybeNumber(r?.refLow);
  //   const highNum = parseMaybeNumber(r?.refHigh);
  //   if (lowNum !== null && highNum !== null) {
  //     r.refRange = buildRefRange(r);
  //   }
  // });

  const res = await ymgzwh_ckfw_save(refRef.value.tableData);
  ElMessage.success("保存成功");
  refreshRef();
};

// 监听 topWswRow 变化，自动设置 isSpecifyMicrobe 并刷新下面表格
watch(
  () => topWswRow.value,
  (newVal) => {
    // 如果是手动清空选中（选择"全部"导致的），不自动修改 isSpecifyMicrobe
    if (isManualClearSelection.value) {
      return;
    }

    if (newVal && newVal.id) {
      // 有选中的微生物，设置为"当前选中微生物"
      refQuery.isSpecifyMicrobe = 2;
    } else {
      // 取消选中，如果当前值是"当前选中微生物"，则重置为"全部"
      if (refQuery.isSpecifyMicrobe === 2) {
        refQuery.isSpecifyMicrobe = "";
      }
    }
    // 刷新参考范围表格
    refreshRef(true);
  },
  { deep: true }
);

// 切换左侧记录时刷新，初始化所有筛选条件
watch(
  () => props.selectedId,
  () => {
    // selectedId 变化后统一清空当前页并刷新列表
    initFunc();
  }
);
const initFunc = () => {
  microbeQuery.keyword = "";
  topWswRow.value = {};
  lastSelectedMicrobeId.value = null;
  refQuery.keyword = "";
  refQuery.isSpecifyMicrobe = "";
  refQuery.experimentalType = null;
  refQuery.sampleType = "";
  // 刷新两个表格
  refreshMicrobe(true);
  refreshRef(true);
};
onMounted(() => {
  initFunc();
});
</script>

<style scoped></style>
