<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="项目名称/编码/英文名称" clearable @change="refreshTable(true)" />
            <el-select class="w-[180px]" v-model="query.group" placeholder="全部科室/小组" :teleported="false" @change="refreshTable(true)">
              <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.tstatus === 1">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.tstatus === 0">停用</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">分发规则</div>
          <div class="flex gap-2">
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="isAdding || !selectedRow || !selectedRow.id">删除</el-button>
            <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
            <!-- 样本区间号（起止） -->
            <template #sampleRange>
              <div class="flex items-center gap-2 w-full">
                <el-input-number v-model="form.startNo" :controls="false" placeholder="开始号" style="width: 100%" />
                <span class="text-[#999]">—</span>
                <el-input-number v-model="form.endNo" :controls="false" placeholder="结束号" style="width: 100%" />
              </div>
            </template>
            <!-- 时间范围（起止） -->
            <template #timeRange>
              <div class="flex items-center gap-2 w-full">
                <el-input v-model="form.beginTime" placeholder="00:00:00" />
                <span class="text-[#999]">—</span>
                <el-input v-model="form.endTime" placeholder="23:59:59" />
              </div>
            </template>
            <!-- 分发至星期（表单内部） -->
            <template #weekSection>
              <div class="flex items-center flex-wrap gap-4">
                <el-checkbox-group v-model="form.weekDays">
                  <el-checkbox v-for="opt in weekOptions" :key="opt.value" :label="opt.value">{{ opt.label }}</el-checkbox>
                </el-checkbox-group>
              </div>
            </template>
          </CustomForm>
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
import { yqsz_ffgz_getTableList, yqsz_ffgz_save, yqsz_ffgz_del, yqsz_ffgz_changeStatus } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
// 可选父级入参
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

// 查询与状态
const groupOptions = [
  { label: "全部科室/小组", value: "" },
  { label: "检验科-生化组", value: "bio" },
  { label: "检验科-免疫组", value: "imm" }
];
const query = reactive({ keyword: "", group: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

// 表单
const formRef = ref();
const emptyForm = {
  id: null,
  type: 0,
  tname: "",
  startNo: null,
  endNo: null,
  prefix: "",
  beginTime: "00:00:00",
  endTime: "23:59:59",
  cycle: "",
  nextNo: 1,
  visitType: "",
  sendDept: null,
  sampleGroup: null,
  sampleType: "",
  tsort: null,
  distributionGroup: null,
  emerFlag: 0,
  autoPrintFlag: 0,
  printNum: null,
  remark: "",
  weekDays: [],
  filterHoliday: 0,
  status: 1
};
const form = reactive({ ...emptyForm });
// 星期选项（周一至周日）
const weekOptions = [
  { name: "星期一", id: "1" },
  { name: "星期二", id: "2" },
  { name: "星期三", id: "3" },
  { name: "星期四", id: "4" },
  { name: "星期五", id: "5" },
  { name: "星期六", id: "6" },
  { name: "星期天", id: "7" },
  { name: "遇法定节假日", id: "0" }
];
const formConfig = computed(() => [
  {
    type: "select",
    label: "规则类型",
    span: 12,
    prop: "type",
    attrs: { placeholder: "请选择" },
    options: [
      { label: "默认规则", value: 0 },
      { label: "按科室规则", value: 1 },
      { label: "按小组规则", value: 2 }
    ]
  },
  { type: "input", label: "规则名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "样本区间号", span: 12, prop: "sampleRange" },
  { type: "input", label: "样本号前缀", span: 12, prop: "prefix", attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "时间范围", span: 12, prop: "timeRange" },
  {
    type: "select",
    label: "复位周期",
    span: 12,
    prop: "cycle",
    options: [
      { label: "日", value: "1" },
      { label: "周", value: "2" },
      { label: "月", value: "3" }
    ]
  },
  { type: "input-number", label: "下一样本号", span: 12, prop: "nextNo", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right" } },
  {
    type: "select",
    label: "就诊类型",
    span: 12,
    prop: "visitType",
    options: [
      { label: "门诊", value: "opd" },
      { label: "住院", value: "ipd" }
    ]
  },
  {
    type: "select",
    label: "送检科室",
    span: 12,
    prop: "sendDept",
    options: [
      { label: "门诊", value: 1 },
      { label: "住院", value: 2 }
    ]
  },
  {
    type: "select",
    label: "采样组",
    span: 12,
    prop: "sampleGroup",
    options: [
      { label: "生化", value: 1 },
      { label: "免疫", value: 2 }
    ]
  },
  {
    type: "select",
    label: "样本类型",
    span: 12,
    prop: "sampleType",
    options: [
      { label: "血清", value: "serum" },
      { label: "血浆", value: "plasma" }
    ]
  },
  { type: "input-number", label: "优先次序", span: 12, prop: "tsort", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  {
    type: "select",
    label: "分发小组",
    span: 12,
    prop: "distributionGroup",
    options: [
      { label: "A 线", value: 1 },
      { label: "B 线", value: 2 }
    ]
  },
  { type: "switch", label: "急查标识", span: 12, prop: "emerFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "是否启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "自动打印", span: 12, prop: "autoPrintFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "input-number", label: "打印份数", span: 12, prop: "printNum", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right", placeholder: "请输入正整数", style: { width: "100%" } } },
  { type: "input", label: "备注", span: 24, prop: "remark", attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "分发至星期", span: 24, prop: "weekSection" }
]);

// 表格列
const columns = [
  { prop: "id", label: "规则编码", width: 120 },
  { prop: "tname", label: "规则名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "sampleRange", label: "样本区间内", minWidth: 120, formatter: (row) => `${row.startNo || ""}-${row.endNo || ""}` },
  { prop: "typeName", label: "规则类型", minWidth: 100 },
  { prop: "sampleGroupName", label: "采样组", minWidth: 100 },
  { prop: "distributionGroupName", label: "分发小组", minWidth: 100 },
  { prop: "tstatus", label: "是否启用", width: 110, formatter: (row) => (row.tstatus === 1 ? "启用" : "停用") }
];

// 数据源
const getListApi = async (params) => {
  const res = await yqsz_ffgz_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || "",
    sampleGroup: query.group || 0,
    distributionGroup: 0
  });
  if (res.code === 0) {
    return { code: 0, data: { records: res.data.records || [], total: res.data.total || 0 } };
  }
  return { code: -1, data: { records: [], total: 0 } };
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, group: query.group, typeId: currentTypeId.value }, reset);
};

const resetQuery = () => {
  query.keyword = "";
  query.group = "";
  refreshTable(true);
};

const onRowClick = async (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  // 转换接口数据到表单
  const weekDays = [];
  if (row.monday === 1) weekDays.push("Mon");
  if (row.tuesday === 1) weekDays.push("Tue");
  if (row.wednesday === 1) weekDays.push("Wed");
  if (row.thursday === 1) weekDays.push("Thu");
  if (row.friday === 1) weekDays.push("Fri");
  if (row.saturday === 1) weekDays.push("Sat");
  if (row.sunday === 1) weekDays.push("Sun");
  Object.assign(form, {
    ...row,
    weekDays,
    status: row.tstatus
  });
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    // 转换 weekDays 到星期字段
    const saveData = {
      ...form,
      monday: form.weekDays.includes("Mon") ? 1 : 0,
      tuesday: form.weekDays.includes("Tue") ? 1 : 0,
      wednesday: form.weekDays.includes("Wed") ? 1 : 0,
      thursday: form.weekDays.includes("Thu") ? 1 : 0,
      friday: form.weekDays.includes("Fri") ? 1 : 0,
      saturday: form.weekDays.includes("Sat") ? 1 : 0,
      sunday: form.weekDays.includes("Sun") ? 1 : 0
    };
    delete saveData.weekDays;
    const res = await yqsz_ffgz_save(saveData);
    if (res.code === 0) {
      ElMessage.success("保存成功");
      refreshTable();
      isAdding.value = false;
    }
  } catch (e) {
    console.error("保存失败", e);
  }
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await yqsz_ffgz_del({ ids: [selectedRow.value.id] });
    if (res.code === 0) {
      ElMessage.success("删除成功");
      refreshTable(true);
      selectedRow.value = null;
      handleAdd();
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败", e);
    }
  }
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  const res = await yqsz_ffgz_changeStatus({
    ids: [selectedRow.value.id],
    status: enabled ? 1 : 0
  });
  if (res.code === 0) {
    ElMessage.success("状态已更新");
    selectedRow.value.tstatus = enabled ? 1 : 0;
    form.status = enabled ? 1 : 0;
    refreshTable();
  }
};

watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val;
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
