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
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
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
                <el-input v-model="form.sampleRangeStart" placeholder="开始号" />
                <span class="text-[#999]">—</span>
                <el-input v-model="form.sampleRangeEnd" placeholder="结束号" />
              </div>
            </template>
            <!-- 时间范围（起止） -->
            <template #timeRange>
              <div class="flex items-center gap-2 w-full">
                <el-input v-model="form.timeStart" placeholder="00:00:00" />
                <span class="text-[#999]">—</span>
                <el-input v-model="form.timeEnd" placeholder="23:59:59" />
              </div>
            </template>
            <!-- 分发至星期（表单内部） -->
            <template #weekSection>
              <div class="flex items-center flex-wrap gap-4">
                <el-checkbox-group v-model="form.weekDays">
                  <el-checkbox v-for="opt in weekOptions" :key="opt.value" :label="opt.value">{{ opt.label }}</el-checkbox>
                </el-checkbox-group>
                <el-checkbox v-model="form.includeHolidays">遇法定节假日</el-checkbox>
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

// Mock 数据
const USE_MOCK = true;
const MOCK_DATA = Array.from({ length: 50 }).map((_, i) => ({
  id: i + 1,
  ruleName: `规则${i + 1}`,
  code: 7000 + i,
  sampleRange: `${(i % 3) + 1}-${(i % 3) + 9999}`,
  orderType: i % 2 === 0 ? "按病人" : "按条码",
  groupName: i % 2 === 0 ? "生化" : "免疫",
  enabled: i % 3 !== 0
}));

// 表单
const formRef = ref();
const emptyForm = {
  id: "",
  ruleType: "default",
  ruleName: "",
  sampleRangeStart: "",
  sampleRangeEnd: "",
  timeStart: "00:00:00",
  timeEnd: "23:59:59",
  nextOrderNo: 1,
  sendDept: "",
  sampleType: "",
  priority: "",
  urgent: false,
  autoPrint: false,
  prefix: "",
  retainDays: "",
  resetPeriod: "day",
  visitType: "",
  collectGroup: "",
  groupName: "",
  subGroupName: "",
  enabled: true,
  printCount: null,
  remark: "",
  weekDays: [],
  includeHolidays: false
};
const form = reactive({ ...emptyForm });
// 星期选项（周一至周日）
const weekOptions = [
  { label: "星期一", value: "Mon" },
  { label: "星期二", value: "Tue" },
  { label: "星期三", value: "Wed" },
  { label: "星期四", value: "Thu" },
  { label: "星期五", value: "Fri" },
  { label: "星期六", value: "Sat" },
  { label: "星期天", value: "Sun" }
];

const formConfig = computed(() => [
  {
    type: "select",
    label: "规则类型",
    span: 12,
    prop: "ruleType",
    attrs: { placeholder: "请选择" },
    options: [
      { label: "默认规则", value: "default" },
      { label: "按科室规则", value: "dept" },
      { label: "按小组规则", value: "group" }
    ]
  },
  { type: "input", label: "规则名称", span: 12, prop: "ruleName", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "样本区间号", span: 12, prop: "sampleRange" },
  { type: "input", label: "样本号前缀", span: 12, prop: "prefix", attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "时间范围", span: 12, prop: "timeRange" },
  {
    type: "select",
    label: "复位周期",
    span: 12,
    prop: "resetPeriod",
    options: [
      { label: "日", value: "day" },
      { label: "周", value: "week" },
      { label: "月", value: "month" }
    ]
  },
  { type: "input-number", label: "下一样本号", span: 12, prop: "nextOrderNo", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right" } },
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
      { label: "门诊", value: "opd" },
      { label: "住院", value: "ipd" }
    ]
  },
  {
    type: "select",
    label: "采样组",
    span: 12,
    prop: "collectGroup",
    options: [
      { label: "生化", value: "bio" },
      { label: "免疫", value: "imm" }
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
  {
    type: "select",
    label: "小组名称",
    span: 12,
    prop: "groupName",
    options: [
      { label: "一组", value: "g1" },
      { label: "二组", value: "g2" }
    ]
  },
  { type: "input", label: "优先次序", span: 12, prop: "priority", attrs: { placeholder: "请输入内容" } },
  {
    type: "select",
    label: "分发小组",
    span: 12,
    prop: "subGroupName",
    options: [
      { label: "A 线", value: "lineA" },
      { label: "B 线", value: "lineB" }
    ]
  },
  { type: "switch", label: "急查标识", span: 12, prop: "urgent" },
  { type: "switch", label: "是否启用", span: 12, prop: "enabled" },
  { type: "switch", label: "自动打印", span: 12, prop: "autoPrint" },
  { type: "input-number", label: "打印份数", span: 12, prop: "printCount", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right", placeholder: "请输入正整数", style: { width: "100%" } } },
  { type: "input", label: "备注", span: 24, prop: "remark", attrs: { placeholder: "请输入内容" } },
  { type: "slot", label: "分发至星期", span: 24, prop: "weekSection" }
]);

// 表格列
const columns = [
  { prop: "code", label: "规则编码", width: 120 },
  { prop: "ruleName", label: "规则名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "sampleRange", label: "样本区间内", minWidth: 120 },
  { prop: "orderType", label: "分单类型", minWidth: 100 },
  { prop: "groupName", label: "小组名称", minWidth: 100 },
  { prop: "enabled", label: "是否启用", width: 110 }
];

// 数据源
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || "").toLowerCase();
  const group = params?.group ?? query.group;
  if (USE_MOCK) {
    let list = MOCK_DATA;
    if (group) list = list.filter((r) => (group === "bio" ? r.groupName === "生化" : r.groupName === "免疫"));
    const filtered = list.filter((r) => !keyword || r.ruleName.toLowerCase().includes(keyword) || String(r.code).includes(keyword));
    const start = ((params?.pageIndex || params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const end = start + (params?.pageSize || 20);
    const records = filtered.slice(start, end);
    return { code: 200, data: { records, total: filtered.length } };
  }
  // TODO: 接口对接
  return { code: 200, data: { records: [], total: 0 } };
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
  Object.assign(form, row);
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    ElMessage.success("保存成功（Mock）");
    refreshTable();
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    ElMessage.success("删除成功（Mock）");
    refreshTable(true);
    selectedRow.value = null;
    handleAdd();
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  selectedRow.value.enabled = enabled;
  form.enabled = enabled;
  ElMessage.success("状态已更新（Mock）");
  refreshTable();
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
