<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="采样管名称/简称/简码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="cygwh_getTableList" @handleCurrentChange="onRowClick">
            <template #color="{ row }">
              <div class="flex items-center gap-2">
                <div :style="{ width: '100%', height: '28px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
              </div>
            </template>
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">采样管详情</div>
          <div class="flex gap-2">
            <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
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
import { cygwh_getTableList, cygwh_save, cygwh_changeStatus, cygwh_del, getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts,useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "TubeTypeEnum", //采样管-试管类型
]);
const { dicts } = useDicts([
  "sample_type", //样本类型字典类型
]);
// 从父级传入当前树id（若父级未传，会使用内部存储）
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const pager = reactive({ page: 1, pageSize: 20, total: 0 }); // 兼容旧逻辑（不再直接使用）
const selectedRow = ref(null);
const isAdding = ref(false);

const unitOptions = ref([
  { label: "ml", value: "1" },
  { label: "L", value: "2" }
]);
const sglxOptions = ref([
  { label: "试管", value: "1" },
  { label: "管", value: "2" }
]);
let arr = ["org_level", "org_category"];
const data = {
  code: 200,
  message: "操作成功",
  data: {
    org_level: [
      {
        id: 2,
        type: "org_level",
        code: "2",
        name: "三级乙等",
        value: "2",
        status: 1,
        nameShort: "SJYD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 3,
        type: "org_level",
        code: "3",
        name: "三级丙等",
        value: "3",
        status: 1,
        nameShort: "SJBD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 4,
        type: "org_level",
        code: "4",
        name: "二级甲等",
        value: "4",
        status: 1,
        nameShort: "EJJD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 5,
        type: "org_level",
        code: "5",
        name: "二级乙等",
        value: "5",
        status: 1,
        nameShort: "EJYD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 6,
        type: "org_level",
        code: "6",
        name: "二级丙等",
        value: "6",
        status: 1,
        nameShort: "EJBD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 7,
        type: "org_level",
        code: "7",
        name: "一级甲等",
        value: "7",
        status: 1,
        nameShort: "YJJD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 8,
        type: "org_level",
        code: "8",
        name: "一级乙等",
        value: "8",
        status: 1,
        nameShort: "YJYD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 9,
        type: "org_level",
        code: "9",
        name: "一级丙等",
        value: "9",
        status: 1,
        nameShort: "YJBD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 10,
        type: "org_level",
        code: "10",
        name: "未定级",
        value: "10",
        status: 1,
        nameShort: "WDJ",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 1,
        type: "org_level",
        code: "1",
        name: "三级甲等",
        value: "1",
        status: 1,
        nameShort: "SJJD",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-25 10:24:14"
      }
    ],
    org_category: [
      {
        id: 11,
        type: "org_category",
        code: "1",
        name: "综合医院",
        value: "1",
        status: 1,
        nameShort: "ZHYY",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 12,
        type: "org_category",
        code: "2",
        name: "中医医院",
        value: "2",
        status: 1,
        nameShort: "ZYYY",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 13,
        type: "org_category",
        code: "3",
        name: "专科医院",
        value: "3",
        status: 1,
        nameShort: "ZKYY",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 14,
        type: "org_category",
        code: "4",
        name: "妇幼保健院",
        value: "4",
        status: 1,
        nameShort: "FYBJY",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 15,
        type: "org_category",
        code: "5",
        name: "社区卫生服务中心",
        value: "5",
        status: 1,
        nameShort: "SQWSFWZX",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 16,
        type: "org_category",
        code: "6",
        name: "乡镇卫生院",
        value: "6",
        status: 1,
        nameShort: "XZWSY",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 17,
        type: "org_category",
        code: "7",
        name: "疾病预防控制中心",
        value: "7",
        status: 1,
        nameShort: "JBYFKZZX",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 18,
        type: "org_category",
        code: "8",
        name: "诊所",
        value: "8",
        status: 1,
        nameShort: "ZS",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 19,
        type: "org_category",
        code: "9",
        name: "卫生室",
        value: "9",
        status: 1,
        nameShort: "WSS",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      },
      {
        id: 20,
        type: "org_category",
        code: "10",
        name: "其他",
        value: "10",
        status: 1,
        nameShort: "QT",
        createTime: "2025-11-18 14:43:25",
        updateTime: "2025-11-18 14:43:25"
      }
    ]
  },
  timestamp: 1764038013555
};
const formRef = ref();
const emptyForm = {
  id: "",
  code: "",
  tname: "",
  nameShort: "",
  shortCode: "",
  unit: "",
  remark: "",
  tubeType: "",
  sampeVolume: "",
  minSampeVolume: "",
  tsort: 0,
  color: "#FF4D4F",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "采样管名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "简称", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "简码", span: 12, prop: "shortCode", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "单位", span: 12, prop: "unit", rules: [{ required: true, message: "请选择", trigger: "change" }], attrs: { placeholder: "请选择", labelKey: "name", valueKey: "id" }, options: dicts.value.sample_type },
  { type: "input", label: "说明", span: 12, prop: "remark", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "试管类型", span: 12, prop: "tubeType", labelKey: "name", valueKey: "id", attrs: { placeholder: "请选择", labelKey: "name", valueKey: "id" }, rules: [{ required: true, message: "请选择", trigger: "change" }], options: fixedDicts.value.TubeTypeEnum },
  { type: "input", label: "采样量", span: 12, prop: "sampeVolume", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "最小采样量", span: 12, prop: "minSampeVolume", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "序号", span: 12, prop: "tsort", attrs: { placeholder: "请输入内容" } },
  { type: "color", label: "颜色", span: 12, prop: "color" },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);

const getFixedDictDataFunc = async () => {
  const res = await getFixedDictData([
    "TubeTypeEnum", //试管类型
    "UnitEnum" //单位
  ]);
  unitOptions.value = res.data.UnitEnum;
  sglxOptions.value = res.data.TubeTypeEnum;
};
// ShowTable 列配置
const columns = [
  { prop: "tname", label: "采样管名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "简称", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampeVolume", label: "采样量", minWidth: 100 },
  { prop: "minSampeVolume", label: "最小采样量", minWidth: 110 },
  { prop: "unit", label: "单位", width: 100 },
  { prop: "color", label: "颜色", width: 85 },
  { prop: "status", label: "是否启用", width: 110 }
];

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset);
};

const onRowClick = async (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  Object.assign(form, row || {});
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleResetForm = () => {
  formRef.value?.resetFields?.();
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    const payload = { ...form };
    const res = await cygwh_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      refreshTable();
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await cygwh_del({ ids: [selectedRow.value.id] });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      handleAdd();
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const status = enabled ? 1 : 0;
    const res = await cygwh_changeStatus({ ids: [selectedRow.value.id], status });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("状态已更新");
      selectedRow.value.status = status;
      form.status = status;
      refreshTable();
    }
  } catch (e) {}
};

// 允许父级动态修改树id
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

onMounted(async () => {
  refreshTable(true);
  getFixedDictDataFunc();
});
</script>

<style scoped lang="scss">
/* 已改用原子类（如 flex-1 flex overflow-hidden 等），此处保留占位以便后续按需补充页面特定样式 */
</style>
