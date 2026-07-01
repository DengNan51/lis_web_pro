<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="规则名称" clearable @change="refreshTable(true)" />
            <searchSelectVal v-model="query.distributionGroupId" placeholder="检验组" clearable :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" style="width: 160px" />
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow?.id">删除</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pb-[30px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">分发规则</div>
          <div class="flex gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
              <!-- 样本区间号（起止） -->
              <template #startNo>
                <div class="flex items-center gap-2 w-full">
                  <el-input-number v-model="form.startNo" :controls="false" placeholder="开始号" style="width: 100%" />
                  <span class="text-[#999]">—</span>
                  <el-input-number v-model="form.endNo" :controls="false" placeholder="结束号" style="width: 100%" />
                </div>
              </template>
              <!-- 时间范围（起止） -->
              <template #rangeTime>
                <div class="flex items-center gap-2 w-full">
                  <el-time-picker v-model="form.beginTime" format="HH:mm:ss" value-format="HH:mm:ss" placeholder="开始时间" />
                  <span class="text-[#999]">—</span>
                  <el-time-picker v-model="form.endTime" format="HH:mm:ss" value-format="HH:mm:ss" placeholder="结束时间" />
                </div>
              </template>
              <!-- 采样组 -->
              <template #sampleGroupId>
                <searchSelectVal
                  v-model="form.sampleGroupId"
                  placeholder="请选择"
                  clearable
                  class="w-[240px]"
                  :httpFn="cyzwh_getTableList"
                  :sendData="{ status: 1 }"
                  label="tname"
                  value="id"
                  listName="records"
                  pageSizeKey="pageSize"
                  pageKey="pageNum"
                  :includeKeyword="true"
                  :defaults="form.sampleGroupName && [{ id: form.sampleGroupId, tname: form.sampleGroupName }]"
                />
              </template>
              <template #distributionGroupId>
                <searchSelectVal
                  v-model="form.distributionGroupId"
                  placeholder="请选择"
                  clearable
                  class="w-[240px]"
                  :httpFn="jyzsz_getTableList"
                  :sendData="{ status: 1 }"
                  label="tname"
                  value="id"
                  listName="records"
                  pageSizeKey="pageSize"
                  pageKey="pageNum"
                  :includeKeyword="true"
                  :defaults="form.distributionGroupName && [{ id: form.distributionGroupId, tname: form.distributionGroupName }]"
                />
              </template>
              <!-- 分发至星期（表单内部） -->
              <template #weekSection>
                <div class="flex items-center flex-wrap gap-4">
                  <el-checkbox-group v-model="form.distributeDays">
                    <el-checkbox v-for="opt in fixedDicts.DayOfWeekEnum" :key="opt.value" :value="opt.value">{{ opt.name }}</el-checkbox>
                  </el-checkbox-group>
                </div>
              </template>
            </CustomForm>
          </el-scrollbar>
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { yqsz_ffgz_getTableList, yqsz_ffgz_save, yqsz_ffgz_del, cyzwh_getTableList, jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useFixedDicts, useDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "RuleTypeEnum", //规则类型
  "ResetCycleEnum", //复位周期
  "DayOfWeekEnum" //星期
]);
const { dicts } = useDicts([
  "sample_type", //样本类型
  "dept", //科室
  "visitType" //就诊类型
]);
// 可选父级入参
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

// 查询与状态
const query = reactive({ keyword: "", distributionGroupId: null });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

// 表单
const formRef = ref();
const emptyForm = {
  id: null,
  type: "",
  tname: "",
  startNo: null,
  endNo: null,
  prefix: "",
  beginTime: "00:00:00",//默认开始时间
  endTime: "23:59:59",//默认结束时间
  cycle: '1',//复位周期 默认日
  nextNo: null,
  visitType: [],//就诊类型
  sendDept: null,
  sampleGroupId: null,
  sampleGroupName: "",
  sampleType: [],
  tsort: null,
  distributionGroupId: null,
  distributionGroupName: "",
  emerFlag: 0,
  autoPrintFlag: 0,
  printNum: null,
  remark: "",
  distributeDays: [],
  filterHoliday: 0,
  status: 1
};
const form = reactive({ ...emptyForm });

// 新增时默认勾选全部星期
const getDefaultDistributeDays = () => fixedDicts.value.DayOfWeekEnum.map((opt) => opt.value);

// 时间范围校验器
const timeRangeValidator = (rule, value, callback) => {
  if (!form.beginTime || !form.endTime) {
    callback(new Error("请选择时间范围"));
  } else if (form.beginTime > form.endTime) {
    callback(new Error("结束时间不能小于开始时间"));
  } else {
    callback();
  }
};

// 样本区间号校验器
const sampleRangeValidator = (rule, value, callback) => {
  // if (form.startNo === null || form.startNo === undefined || form.endNo === null || form.endNo === undefined) {
  //   callback(new Error("请输入样本区间号"));
  // } else if (form.startNo > form.endNo) {
  //   callback(new Error("结束号不能小于开始号"));
  // } else {
  //   callback();
  // }
  callback(); // 逻辑被注释后，必须调用 callback() 让验证通过
};

const formConfig = computed(() => [
  { type: "select", label: "规则类型", span: 12, prop: "type", options: fixedDicts.value.RuleTypeEnum, rules: [{ required: true, message: "请选择", trigger: "blur" }], attrs: { placeholder: "请选择", labelKey: "name", valueKey: "value" } },
  { type: "input", label: "规则名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入", clearable: true } },
  { type: "slot", label: "样本区间号", span: 12, prop: "startNo", rules: [{ required: false, validator: sampleRangeValidator, trigger: "blur" }] },
  // { type: "input", label: "样本号前缀", span: 12, prop: "prefix", attrs: { placeholder: "请输入", clearable: true } },
  { type: "slot", label: "时间范围", span: 12, prop: "rangeTime", rules: [{ required: true, validator: timeRangeValidator, trigger: "blur" }] },
  { type: "select", label: "复位周期", span: 12, prop: "cycle", rules: [{ required: true, validator: timeRangeValidator, trigger: "blur" }], options: fixedDicts.value.ResetCycleEnum, attrs: { labelKey: "name", valueKey: "value", clearable: true } },
  { type: "input-number", label: "下一样本号", span: 12, prop: "nextNo", rules: [{ required: false, message: "请输入", trigger: "blur" }], attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "select", label: "就诊类型", span: 12, prop: "visitType", options: dicts.value.visitType, attrs: { labelKey: "name", valueKey: "value", clearable: true, multiple: true } },
  { type: "select", label: "送检科室", span: 12, prop: "sendDepts", options: dicts.value.dept, attrs: { labelKey: "name", valueKey: "value", multiple: true, clearable: true, collapseTags: true, collapseTagsTooltip: true, filterable: true, clearable: true } },
  { type: "slot", label: "采样组", span: 12, prop: "sampleGroupId", clearable: true },
  { type: "select", label: "样本类型", span: 12, prop: "sampleType", options: dicts.value.sample_type, attrs: { labelKey: "name", valueKey: "value", clearable: true, multiple: true } },
  { type: "slot", label: "分发小组", span: 12, prop: "distributionGroupId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "input-number", label: "优先次序", span: 12, prop: "tsort", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "switch", label: "急查标识", span: 12, prop: "emerFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "是否启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "input-number", label: "打印份数", span: 12, prop: "printNum", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right", placeholder: "请输入正整数", style: { width: "100%" } } },
  { type: "switch", label: "自动打印", span: 12, prop: "autoPrintFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "input", label: "备注", span: 12, prop: "remark", attrs: { placeholder: "请输入", clearable: true } },
  { type: "slot", label: "分发至星期", span: 24, prop: "weekSection" }
]);

// 表格列
const columns = [
  { prop: "tname", label: "规则名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "typeName", label: "规则类型", minWidth: 100 },
  { prop: "sampleBetweenNo", label: "样本区间号", minWidth: 120, formatter: (row) => `${row.startNo || ""}-${row.endNo || ""}` },
  { prop: "sampleGroupName", label: "采样组名称", minWidth: 100 },
  { prop: "distributionGroupName", label: "分发小组", minWidth: 100 },
  { prop: "tsort", label: "优先次序", minWidth: 100 },
  { prop: "status", label: "是否启用", width: 110 }
];

// 数据源
const getListApi = async (params) => {
  const res = await yqsz_ffgz_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword,
    distributionGroupId: query.distributionGroupId,
    distributionGroup: 0
  });

  return res;
};

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false, keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ keyword: query.keyword, distributionGroupId: query.distributionGroupId }, reset);
  if (!keepCurrentRow || !targetId) return;
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const resetQuery = () => {
  query.keyword = "";
  query.distributionGroupId = null;
  refreshTable(true);
};

const onRowClick = async (row) => {
  formRef.value?.clearValidate?.();
  selectedRow.value = row;
  isAdding.value = false;
  // 转换接口数据到表单
  // Object.assign(form, row);
  for (const key in row) {
    if (key === "distributeDays") {
      form[key] = row[key] || [];
    } else {
      form[key] = row[key];
    }
  }
};

const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  Object.assign(form, emptyForm);
  form.distributeDays = getDefaultDistributeDays();
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    // 额外校验时间范围
    if (form.beginTime && form.endTime && form.beginTime > form.endTime) {
      ElMessage.warning("结束时间不能小于开始时间");
      return;
    }
    // 额外校验样本区间号
    if (form.startNo !== null && form.endNo !== null && form.startNo > form.endNo) {
      ElMessage.warning("样本结束号不能小于开始号");
      return;
    }
    const res = await yqsz_ffgz_save({ ...form });
    ElMessage.success("保存成功");
    isAdding.value = false;
    await refreshTable(false, true, selectedRow.value?.id || form.id || res?.data?.id);
  } catch (e) {
    console.error("保存失败", e);
  }
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await yqsz_ffgz_del({ ids: [selectedRow.value.id] });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      refreshTable(true);
      selectedRow.value = null;
      isAdding.value = false;
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败", e);
    }
  }
};

watch(
  () => props.typeId,
  () => {
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    Object.assign(form, emptyForm);
  }
);

onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped></style>
