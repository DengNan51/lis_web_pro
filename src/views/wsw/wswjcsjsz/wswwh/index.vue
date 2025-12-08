<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] whitespace-nowrap">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center flex-wrap">
            <el-input class="w-[180px]" v-model="query.keyword" placeholder="微生物名称/简称/简码" clearable @change="refreshTable(true)" />
            <span class="text-[rgba(0,0,0,.6)] text-[14px]">药敏组</span>
            <el-select v-model="query.drugSensitiveGroup" placeholder="请选择药敏组" clearable @change="refreshTable(true)" class="w-[180px]">
              <el-option v-for="(item, index) in drugGroupOptions" :key="index" :label="item.tname" :value="item.id" />
            </el-select>
            <!-- <span>关联药品组</span>
            <el-select v-model="query.isRelevanceDrugGroup" placeholder="是否关联" clearable @change="refreshTable(true)" class="w-[140px]">
              <el-option label="关联" :value="'1'" />
              <el-option label="不关联" :value="'0'" />
            </el-select> -->
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button> -->
            <el-button type="primary" @click="handleImport">导入</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <!-- 预留：额外筛选输入框位 -->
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
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-3 pb-[30px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">微生物详情</div>
          <div class="flex gap-2">
            <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
          </el-scrollbar>
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
    <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="导入" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import DictImport from "@/components/DictImport/index.vue";
import { wswwh_getTableList, wswwh_save, wswwh_changeStatus, wswwh_del, wswwh_importData } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import {
  ymgzwh_getTableList //药敏组下拉框
} from "@/api/server/wsw/wswjcsz/wswjcsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "bacterial_attr" //菌属
]);
// 可由父级传入当前树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "", drugSensitiveGroup: undefined, isRelevanceDrugGroup: undefined });
const tableRef = ref();
const tableData = ref([]);
const pager = reactive({ page: 1, pageSize: 20, total: 0 });
const selectedRow = ref(null);
const isAdding = ref(false);

// 选项（示例）
const gramOptions = [
  { label: "阳性", value: "阳性" },
  { label: "阴性", value: "阴性" }
];

// 去除 mock，使用真实接口

const formRef = ref();
const emptyForm = {
  id: "",
  tname: "",
  code: "",
  nameShort: "",
  enName: "",
  quickCode: "",
  userCode: "",
  drugSensitiveGroup: undefined,
  bacterialAttr: "",
  gramType: "",
  instrumentCode: "",
  whonetCode: "",
  standardCode: "",
  vendorCode: "",
  tsort: "",
  assistCodeOne: "",
  assistCodeTwo: "",
  remark: "",
  status: 1,
  isDelete: 0,
  createByName: "",
  createById: "",
  updateByName: "",
  updateById: ""
};
const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  { type: "input", label: "微生物名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "编码", span: 12, prop: "code" },
  { type: "input", label: "简称", span: 12, prop: "nameShort" },
  { type: "input", label: "英文名称", span: 12, prop: "enName" },
  { type: "input", label: "快捷码", span: 12, prop: "quickCode" },
  { type: "input", label: "用户编码", span: 12, prop: "userCode" },
  { type: "select", label: "药敏组", span: 12, prop: "drugSensitiveGroup", options: drugGroupOptions.value, attrs: { placeholder: "请选择", valueKey: "id", labelKey: "tname" } },
  { type: "select", label: "菌属", span: 12, prop: "bacterialAttr", options: dicts.value.bacterial_attr, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" } },
  { type: "select", label: "革兰染色类型", span: 12, prop: "gramType", options: gramOptions },
  { type: "input", label: "仪器代码", span: 12, prop: "instrumentCode" },
  { type: "input", label: "Whonet代码", span: 12, prop: "whonetCode" },
  { type: "input", label: "标准代码", span: 12, prop: "standardCode" },
  { type: "input", label: "厂商代码", span: 12, prop: "vendorCode" },
  { type: "input", label: "显示顺序", span: 12, prop: "tsort" },
  { type: "input", label: "辅助代码1", span: 12, prop: "assistCodeOne" },
  { type: "input", label: "辅助代码2", span: 12, prop: "assistCodeTwo" },
  { type: "input", label: "备注", span: 24, prop: "remark" },
  { type: "switch", label: "启用", span: 12, prop: "status" }
]);

// 表格列
const columns = [
  { prop: "tname", label: "微生物名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "nameShort", label: "简称", minWidth: 90, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "quickCode", label: "快捷码", width: 100 },
  { prop: "quickCode", label: "微生物编码", width: 100 },
  { prop: "userCode", label: "用户编码", minWidth: 110 },
  { prop: "status", label: "是否启用", width: 100 },
  { prop: "tsort", label: "显示顺序", width: 100 },
  { prop: "drugSensitiveGroupName", label: "药敏组", width: 100 },
  { prop: "bacterialAttrName", label: "菌属", width: 100 },
  { prop: "gramType", label: "革兰氏染色类型", minWidth: 120 },
  { prop: "instrumentCode", label: "仪器代码", width: 100 },
  { prop: "whonetCode", label: "whonet代码", width: 100 },
  { prop: "standardCode", label: "标准代码", width: 100 },
  { prop: "assistCodeOne", label: "辅助代码1", width: 100 },
  { prop: "assistCodeTwo", label: "辅助代码2", width: 100 }
];

// 数据源（ShowTable）
const getListApi = async (params) => {
  const pageNum = params?.pageNum || params?.currentPage || pager.page || 1;
  const pageSize = params?.pageSize || pager.pageSize || 20;
  const payload = {
    pageNum,
    pageSize,
    keyword: query.keyword || "",
    drugSensitiveGroup: query.drugSensitiveGroup,
    isRelevanceDrugGroup: query.isRelevanceDrugGroup
  };
  const res = await wswwh_getTableList(payload);
  const list = res?.data?.records || [];
  tableData.value = list;
  pager.total = res?.data?.total || 0;
  pager.page = pageNum;
  pager.pageSize = pageSize;
  return { code: res?.code ?? 0, data: { records: list, total: pager.total } };
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList(
    {
      keyword: query.keyword,
      drugSensitiveGroup: query.drugSensitiveGroup,
      isRelevanceDrugGroup: query.isRelevanceDrugGroup
    },
    reset
  );
  selectedRow.value = null;
};

const resetQuery = () => {
  query.keyword = "";
  query.drugSensitiveGroup = undefined;
  query.isRelevanceDrugGroup = undefined;
  refreshTable(true);
};

const onRowClick = async (row) => {
  if (row) {
    formRef.value?.clearValidate?.();
    selectedRow.value = row;
    isAdding.value = false;
    // 使用接口字段填充表单，且将行内 status(1/0) 转换为表单可编辑的 1/0 或布尔
    Object.assign(form, {
      ...emptyForm,
      ...row,
      status: Number(row.status) === 1 ? true : false
    });
  }
};

const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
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
      code: form.code,
      nameShort: form.nameShort,
      enName: form.enName,
      quickCode: form.quickCode,
      userCode: form.userCode,
      drugSensitiveGroup: form.drugSensitiveGroup ?? 0,
      bacterialAttr: form.bacterialAttr,
      gramType: form.gramType,
      instrumentCode: form.instrumentCode,
      whonetCode: form.whonetCode,
      standardCode: form.standardCode,
      vendorCode: form.vendorCode,
      tsort: Number(form.tsort) || 0,
      assistCodeOne: form.assistCodeOne,
      assistCodeTwo: form.assistCodeTwo,
      remark: form.remark,
      status: Number(form.status) === 1 ? 1 : 0,
      isDelete: 0,
      createByName: form.createByName || "",
      createById: form.createById || "",
      updateByName: form.updateByName || "",
      updateById: form.updateById || ""
    };
    if (!payload.id) {
      delete payload.id;
    }
    const res = await wswwh_save(payload);
    if ((res?.code ?? 1) === 200) {
      ElMessage.success("保存成功");
      refreshTable(true);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await wswwh_del({ ids: [selectedRow.value.id] });
    if ((res?.code ?? 1) === 200) {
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
    const res = await wswwh_changeStatus({ ids: [selectedRow.value.id], status: enabled ? 1 : 0 });
    if ((res?.code ?? 1) === 200) {
      selectedRow.value.status = enabled ? 1 : 0;
      form.status = enabled ? 1 : 0;
      ElMessage.success("状态已更新");
      refreshTable();
    }
  } catch (e) {}
};

//点击导入按钮
const showImportDialog = ref(false);
const handleImport = async () => {
  showImportDialog.value = true;
};
//调导入数据接口
const handleDialogImport = (file) => {
  console.log("导入文件:", file);
  // 创建FormData对象
  const formData2 = new FormData();
  formData2.append("file", file);
  // 调用导入接口
  wswwh_importData(formData2).then((res) => {
    if (res.code == 200) {
      ElMessage.success("导入成功！");
      showImportDialog.value = false;
      refreshTable(true);
    } else {
      ElMessage.error(res.message || "导入失败");
    }
  });
};
// 允许父级更新树 id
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
// 药敏组
const drugGroupOptions = ref([]);
const getYmzList = () => {
  ymgzwh_getTableList({
    pageNum: 1,
    pageSize: 999
  }).then((res) => {
    if (res.code == 200) {
      drugGroupOptions.value = res.data.records;
    }
  });
};
onMounted(() => {
  refreshTable(true);
  getYmzList();
});
</script>

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>
