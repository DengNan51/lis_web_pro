<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button> -->
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="培养基名称/简称/代码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="Number(row.status) === 1 ? 'success' : 'danger'" size="small">{{ Number(row.status) === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-3 pb-[30px] border-l-[2px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">培养基详情</div>
          <div class="flex gap-2">
            <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
              <template #time>
                  <div class="w-full flex jtzz">
                    <el-input v-model="form.cultureResultTime" placeholder="请输入" class="input-with-select">
                      <template #append>
                        <el-select v-model="form.cultureResultUnit" placeholder="Select" style="width: 115px">
                          <el-option label="Restaurant" value="1" />
                          <el-option label="Order No." value="2" />
                          <el-option label="Tel" value="3" />
                        </el-select>
                      </template>
                    </el-input>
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
import { pyjwh_getTableList, pyjwh_save, pyjwh_changeStatus, pyjwh_del } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

// 父级可传入树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const pager = reactive({ page: 1, pageSize: 20, total: 0 });
const selectedRow = ref(null);
const isAdding = ref(false);

const isOk = (code) => code === 0 || code === 200;

// 选项（示例）
const cultureTypeOptions = [
  { label: "需氧", value: "1" },
  { label: "厌氧", value: "2" }
];
const cultureResultUnitOptions = [
  { label: "小时", value: "小时" },
  { label: "分钟", value: "分钟" }
];

// 去除 mock，使用真实接口

const formRef = ref();
const emptyForm = {
  id: "",
  tname: "",
  userCode: "",
  nameShort: "",
  enName: "",
  quickCode: "",
  cultureType: "",
  cultureCondition: "",
  cultureResultTime: "",
  cultureResultUnit: "小时",
  tsort: "",
  remark: "",
  status: 1,
  isDelete: 0,
  createByName: "",
  createById: "",
  updateByName: "",
  updateById: "",
  time: ""
};
const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  { type: "input", label: "培养基名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "用户编码", span: 12, prop: "userCode" },
  { type: "input", label: "简称", span: 12, prop: "nameShort" },
  { type: "input", label: "英文名称", span: 12, prop: "enName" },
  { type: "input", label: "快捷码", span: 12, prop: "quickCode" },
  { type: "select", label: "培养种类", span: 12, prop: "cultureType", options: cultureTypeOptions },
  { type: "input", label: "培养条件", span: 12, prop: "cultureCondition" }, //之前是下拉框，谢鑫喊改成输入框
  { type: "slot", label: "培养结果时间", prop: "time", span: 12 },

  {
    type: "input",
    label: "结果提示时间",
    span: 12,
    prop: "cultureResultTime"
  },
  { type: "select", label: "结果时间单位", span: 12, prop: "cultureResultUnit", options: cultureResultUnitOptions },

  { type: "input", label: "显示顺序", span: 12, prop: "tsort" },
  { type: "input", label: "备注", span: 24, prop: "remark" },
  { type: "switch", label: "启用", span: 12, prop: "status" }
]);

// 表格列
const columns = [
  { prop: "tname", label: "培养基名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "cultureType", label: "培养种类", width: 110 },
  { prop: "cultureCondition", label: "培养条件", width: 110 },
  { prop: "cultureResultTime", label: "结果提示时间", width: 120 },
  { prop: "nameShort", label: "简称", width: 100 },
  { prop: "enName", label: "英文名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "quickCode", label: "快捷码", minWidth: 140, showOverflowTooltip: true },
  { prop: "userCode", label: "用户编码", minWidth: 140, showOverflowTooltip: true },
  { prop: "tsort", label: "显示顺序", minWidth: 140, showOverflowTooltip: true },
  { prop: "status", label: "是否启用", width: 100 }
];

// 数据源（ShowTable）
const getListApi = async (params) => {
  const pageNum = params?.pageNum || params?.currentPage || pager.page || 1;
  const pageSize = params?.pageSize || pager.pageSize || 20;
  const payload = { pageNum, pageSize, offset: 0, keyword: query.keyword || "" };
  const res = await pyjwh_getTableList(payload);
  const list = res?.data?.records || [];
  pager.total = res?.data?.total || 0;
  pager.page = pageNum;
  pager.pageSize = pageSize;
  return { code: res?.code ?? 200, data: { records: list, total: pager.total } };
};

const refreshTable = (reset = false) => {
  selectedRow.value = null;
  tableRef.value?.getList({ keyword: query.keyword }, reset);
};

const onRowClick = async (row) => {
  if (!row) return;
  selectedRow.value = row;
  isAdding.value = false;
  Object.assign(form, { ...emptyForm, ...row, status: Number(row.status) === 1 ? true : false });
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    const payload = {
      id: form.id || 0,
      tname: form.tname,
      userCode: form.userCode,
      nameShort: form.nameShort,
      enName: form.enName,
      quickCode: form.quickCode,
      cultureType: form.cultureType,
      cultureCondition: form.cultureCondition,
      cultureResultTime: Number(form.cultureResultTime) || 0,
      cultureResultUnit: form.cultureResultUnit,
      tsort: Number(form.tsort) || 0,
      remark: form.remark,
      status: Number(form.status) === 1 ? 1 : 0,
      isDelete: 0,
      createByName: form.createByName || "",
      createById: form.createById || "",
      updateByName: form.updateByName || "",
      updateById: form.updateById || ""
    };
    if (!payload.id) delete payload.id;
    const res = await pyjwh_save(payload);
    if (isOk(res?.code)) {
      ElMessage.success("保存成功");
      refreshTable(true);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await pyjwh_del({ ids: [selectedRow.value.id] });
    if (isOk(res?.code)) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      handleAdd();
      refreshTable(true);
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const res = await pyjwh_changeStatus({ ids: [selectedRow.value.id], status: enabled ? 1 : 0 });
    if (isOk(res?.code)) {
      selectedRow.value.status = enabled ? 1 : 0;
      form.status = enabled ? 1 : 0;
      ElMessage.success("状态已更新");
      refreshTable();
    }
  } catch (e) {}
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

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>

