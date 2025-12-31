<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 10:00:00
 * @Description: 基本质控规则页签
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <!-- 左侧 -->
    <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] pl-[0]">
      <div class="flex items-center gap-2 mb-[12px]">
        <div class="flex gap-2">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
        </div>
        <div class="ml-auto flex gap-2 items-center">
          <el-input class="w-[260px]" v-model="query.keyword" placeholder="规则名称/编号" clearable @change="refreshTable(true)" />
        </div>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getTableListApi" @handleCurrentChange="onRowClick">
          <template #ruleType="{ row }">
            <el-tag :type="row.ruleType === 1 ? 'success' : 'warning'" size="small">{{ row.ruleType === 1 ? "失控" : "警告" }}</el-tag>
          </template>
          <template #color="{ row }">
            <div class="flex items-center gap-2">
              <div :style="{ width: '100%', height: '28px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
            </div>
          </template>
          <template #isUsed="{ row }">
            <el-tag :type="row.isUsed === 1 ? 'success' : 'info'" size="small">{{ row.isUsed === 1 ? "是" : "否" }}</el-tag>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 右侧 -->
    <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[1px] border-l-[#f2f3f5] overflow-hidden">
      <div class="flex items-center">
        <div class="flex-1 text-[#333] text-[14px] font-semibold leading-[32px]">基本质控规则详情</div>
        <div class="flex gap-2">
          <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          <el-button @click="handleCancel" v-if="isAdding">取消</el-button>
        </div>
      </div>
      <el-scrollbar>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const query = reactive({ keyword: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

const formRef = ref();
const emptyForm = {
  id: "",
  ruleName: "",
  ruleCode: "",
  ruleType: 1,
  ruleDesc: "",
  ruleFormula: "",
  color: "#FF4500",
  isUsed: 1
};
const form = reactive({ ...emptyForm });

// 规则类型选项
const ruleTypeOptions = [
  { label: "失控", value: 1 },
  { label: "警告", value: 2 }
];

// 是否启用选项
const isUsedOptions = [
  { label: "是", value: 1 },
  { label: "否", value: 0 }
];

const formConfig = computed(() => [
  {
    type: "input",
    label: "基本质控规则名称",
    span: 12,
    prop: "",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入规则名称" }
  },
  {
    type: "input",
    label: "N个结果",
    span: 12,
    prop: "ruleCode",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入规则编号", disabled: !isAdding.value }
  },
  {
    type: "input",
    label: "M结果",
    span: 12,
    prop: "ruleType",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入M结果" }
  },
  {
    type: "input",
    label: "X轴限",
    span: 12,
    prop: "ruleDesc",
    attrs: { placeholder: "请输入规则说明" }
  },
  {
    type: "input",
    label: "Y轴限",
    span: 12,
    prop: "ruleDesc",
    attrs: { placeholder: "请输入规则说明" }
  },
  {
    type: "select",
    label: "规则状态",
    span: 12,
    prop: "ruleType",
    rules: [{ required: true, message: "请选择", trigger: "blur" }],
    attrs: { placeholder: "请选择规则状态" },
    options: ruleTypeOptions
  },
  {
    type: "color",
    label: "颜色",
    span: 12,
    prop: "color"
  },
  {
    type: "input",
    label: "规则说明",
    span: 24,
    prop: "ruleFormula",
    attrs: { placeholder: "请输入规则说明", type: "textarea", rows: 3 }
  },
  {
    type: "switch",
    label: "是否启用",
    span: 12,
    prop: "isUsed",
    attrs: { placeholder: "请选择", activeValue: 1, inactiveValue: 0 }
  }
]);

// ShowTable 列配置
const columns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "state", label: "规则状态", minWidth: 120 },
  { prop: "color", label: "颜色", minWidth: 100 },
  { prop: "ruleDesc", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "status", label: "是否启用", minWidth: 100, format: (row) => row.status === 1 ? "是" : "否" }
];

/**
 * 获取表格列表（Mock）
 */
const getTableListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          ruleName: "1-2S",
          ruleCode: "1-2S",
          ruleType: 2,
          ruleDesc: "2个标准差警告规则",
          ruleFormula: "1个质控值超出均值±2SD但未超出±3SD",
          color: "#FF4500",
          isUsed: 1
        },
        {
          id: 2,
          ruleName: "2-2S",
          ruleCode: "2-2S",
          ruleType: 1,
          ruleDesc: "连续2点超出2个标准差",
          ruleFormula: "2个连续的质控值超出均值±2SD",
          color: "#FF0000",
          isUsed: 1
        },
        {
          id: 3,
          ruleName: "1-3S",
          ruleCode: "1-3S",
          ruleType: 1,
          ruleDesc: "3个标准差失控规则",
          ruleFormula: "1个质控值超出均值±3SD",
          color: "#FF0000",
          isUsed: 1
        },
        {
          id: 4,
          ruleName: "R-4S",
          ruleCode: "R-4S",
          ruleType: 1,
          ruleDesc: "极差超过4个标准差",
          ruleFormula: "同批内两个质控值之间差值>4SD",
          color: "#FF0000",
          isUsed: 1
        },
        {
          id: 5,
          ruleName: "4-1S",
          ruleCode: "4-1S",
          ruleType: 1,
          ruleDesc: "连续4点超出1个标准差",
          ruleFormula: "连续4个质控值在均值同一侧且均超出±1SD",
          color: "#FFA500",
          isUsed: 1
        },
        {
          id: 6,
          ruleName: "10X",
          ruleCode: "10X",
          ruleType: 1,
          ruleDesc: "连续10点在均值一侧",
          ruleFormula: "连续10个质控值都在均值的同一侧",
          color: "#FFA500",
          isUsed: 0
        }
      ];

      const keyword = query.keyword?.toLowerCase() || "";
      const filteredData = keyword ? mockData.filter((item) => item.ruleName.toLowerCase().includes(keyword) || item.ruleCode.toLowerCase().includes(keyword)) : mockData;

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: filteredData.slice(start, end),
          total: filteredData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

const refreshTable = async (reset = false) => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  //默认选中第一行
  if (tableRef.value?.tableData?.length > 0) {
    tableRef.value?.elTableRef?.setCurrentRow(tableRef.value?.tableData?.[0]);
    selectedRow.value = tableRef.value?.tableData?.[0];
  }
};

const onRowClick = async (row) => {
  formRef.value?.clearValidate?.();
  selectedRow.value = row;
  isAdding.value = false;
  Object.assign(form, row || {});
};

const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleCancel = () => {
  isAdding.value = false;
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    const payload = { ...form };

    // TODO: 调用保存接口
    // const res = await saveRuleApi(payload);

    ElMessage.success("保存成功");
    selectedRow.value = null;
    isAdding.value = false;
    refreshTable();
  } catch (e) {
    console.error(e);
  }
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // await deleteRuleApi({ ids: [selectedRow.value.id] });

    ElMessage.success("删除成功");
    refreshTable();
    selectedRow.value = null;
    isAdding.value = false;
  } catch (e) {
    // 用户取消
  }
};

onMounted(async () => {
  refreshTable(true);
});
</script>

<style scoped lang="scss"></style>
