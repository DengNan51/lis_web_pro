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
        <div class="flex gap-2 items-center">
          <span class="whitespace-nowrap">质控类型</span>
          <el-select v-model="query.ruleType" placeholder="请选择" clearable @change="refreshTable(true)" class="w-[180px]" :empty-values="[null, undefined]" :value-on-clear="null">
            <el-option v-for="item in ruleTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
        <div class="flex gap-2 ml-auto">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
        </div>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getTableListApi" @handleCurrentChange="onRowClick">
          <!-- <template #ruleType="{ row }">
            <el-tag :type="row.ruleType === 1 ? 'success' : 'warning'" size="small">{{ row.ruleType === 1 ? "失控" : "警告" }}</el-tag>
          </template> -->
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
import { ref, reactive, onMounted, computed, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { zkgz_getTableList, zkgz_add, zkgz_edit, zkgz_delete } from "@/api/server/zk/Zkjcsjwh.js";
import { LOCAL_DICTS } from "@/stores/localDicts.js";
const query = reactive({ keyword: "", ruleType: null });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

const formRef = ref();
const emptyForm = {
  id: "",
  ruleName: "",
  ruleDescription: "",
  nResult: null,
  mResult: null,
  xLimit: null,
  yLimit: null,
  color: "#FF4500",
  isEnabled: 1,
  ruleType: 0,
  ruleStatus: 0 // 默认为警告，避免 null 触发 required 验证
};
const form = reactive({ ...emptyForm });

// 规则类型选项
const ruleTypeOptions = LOCAL_DICTS.RULE_TYPE;

// 是否启用选项
const isUsedOptions = [
  { label: "是", value: 1 },
  { label: "否", value: 0 }
];

const formConfig = computed(() => {
  // 根据规则类型判断是否禁用
  // 0: N-xS - M个结果禁用
  // 1: R-xS - N个结果、M个结果禁用，x倍固定为4且禁用
  // 2: N-T - N个结果、M个结果禁用
  // 3: N-X - N个结果、M个结果禁用
  // 4: M of N-xS - 不限制

  const isNResultDisabled = [1].includes(form.ruleType); // R-xS, N-T, N-X 禁用N个结果
  const isMResultDisabled = [0, 1, 2, 3].includes(form.ruleType); // N-xS, R-xS, N-T, N-X 禁用M个结果
  const isXLimitDisabled = [1, 2, 3].includes(form.ruleType); // N-T N-X 禁用x倍

  return [
    {
      type: "input",
      label: "基本质控规则名称",
      span: 24,
      prop: "ruleName",
      rules: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
      attrs: { placeholder: "请输入规则名称" }
    },
    {
      type: "select",
      label: "质控规则类型",
      span: 12,
      prop: "ruleType",
      rules: [{ required: true, message: "请选择质控规则类型", trigger: "change" }],
      attrs: {
        placeholder: "请选择质控规则类型",
        onChange: (value) => {
          // R-xS: x倍固定为4
          if (value === 1) {
            form.xLimit = 4;
          }
          // N-xS, R-xS, N-T, N-X: 清空M个结果
          if ([0, 1, 2, 3].includes(value)) {
            form.mResult = null;
          }
          // R-xS, N-T, N-X: 清空N个结果
          if ([1, 2, 3].includes(value)) {
            form.nResult = null;
          }
          //N-X 清空x倍
          if ([3].includes(value)) {
            form.xLimit = null;
          }
        }
      },
      options: ruleTypeOptions
    },
    {
      type: "input-number",
      label: "N个结果",
      span: 12,
      prop: "nResult",
      attrs: {
        placeholder: isNResultDisabled ? "不可填写" : "请输入N结果",
        min: 0,
        disabled: isNResultDisabled
      }
    },
    {
      type: "input-number",
      label: "M个结果",
      span: 12,
      prop: "mResult",
      attrs: {
        placeholder: isMResultDisabled ? "不可填写" : "请输入M结果",
        min: 0,
        disabled: isMResultDisabled
      }
    },
    {
      type: "input-number",
      label: "X倍",
      span: 12,
      prop: "xLimit",
      attrs: {
        placeholder: isXLimitDisabled ? "不可填写" : "请输入X倍",
        step: 0.1,
        disabled: isXLimitDisabled
      }
    },
    // {
    //   type: "input-number",
    //   label: "Y限值",
    //   span: 12,
    //   prop: "yLimit",
    //   attrs: { placeholder: "请输入Y限值", step: 0.1 }
    // },
    {
      type: "select",
      label: "规则状态",
      span: 12,
      prop: "ruleStatus",
      rules: [{ required: true, message: "请选择规则状态", trigger: "change" }],
      // 编辑禁用
      attrs: { placeholder: "请选择规则状态", disabled: !isAdding.value },
      options: [
        { label: "警告", value: 0 },
        { label: "失控", value: 1 }
      ]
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
      prop: "ruleDescription",
      attrs: { placeholder: "请输入规则说明", type: "textarea", rows: 3 }
    },
    {
      type: "switch",
      label: "是否启用",
      span: 12,
      prop: "isEnabled",
      attrs: { activeValue: 1, inactiveValue: 0 }
    }
  ];
});

// ShowTable 列配置
const columns = [
  { prop: "ruleName", label: "基本质控规则名称", minWidth: 160, showOverflowTooltip: true },
  {
    prop: "ruleType",
    label: "质控规则类型",
    width: 120,
    format: (row) => {
      const item = ruleTypeOptions.find((opt) => opt.value === row.ruleType);
      return item ? item.label : "";
    }
  },
  {
    prop: "ruleStatus",
    label: "规则状态",
    width: 120,
    format: (row) => {
      const map = { 0: "警告", 1: "失控" };
      return map[row.ruleStatus] || "";
    }
  },
  { prop: "color", label: "颜色", width: 100 },
  { prop: "ruleDescription", label: "规则说明", minWidth: 180, showOverflowTooltip: true },
  { prop: "isEnabled", label: "是否启用", width: 100, format: (row) => (row.isEnabled === 1 ? "是" : "否") }
];

/**
 * 获取表格列表
 */
const getTableListApi = async (params) => {
  const res = await zkgz_getTableList({
    ...params,
    keyword: query.keyword,
    ruleType: query.ruleType
  });
  return res;
};

const refreshTable = async (reset = false) => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  //默认选中第一行
  if (tableRef.value?.tableData?.length > 0) {
    const firstRow = tableRef.value?.tableData?.[0];
    tableRef.value?.elTableRef?.setCurrentRow(firstRow);
    selectedRow.value = firstRow;
    isAdding.value = false;

    // 清空 form 对象的所有属性
    Object.keys(form).forEach((key) => delete form[key]);
    // 重新赋值行数据
    Object.assign(form, firstRow);

    // 等待 DOM 更新后清除验证
    await nextTick();
    formRef.value?.clearValidate?.();
  } else {
    // 如果没有数据，清空选中状态
    selectedRow.value = null;
    isAdding.value = false;
    Object.keys(form).forEach((key) => delete form[key]);
    Object.assign(form, emptyForm);
  }
};

const onRowClick = async (row) => {
  selectedRow.value = row;
  isAdding.value = false;

  // 清空 form 对象的所有属性
  Object.keys(form).forEach((key) => delete form[key]);
  // 重新赋值行数据
  Object.assign(form, row || {});

  // 等待 DOM 更新后清除验证
  await nextTick();
  formRef.value?.clearValidate?.();
};

const handleAdd = () => {
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();

  // 先清除验证
  formRef.value?.clearValidate?.();

  selectedRow.value = null;
  // 先切换到新增模式（让 disabled 状态先更新）
  isAdding.value = true;

  // 使用 $nextTick 确保响应式更新完成后再修改数据
  nextTick(() => {
    // 清空 form 对象的所有属性（删除之前从 row 中赋值的额外字段）
    Object.keys(form).forEach((key) => delete form[key]);
    // 重新赋值 emptyForm 的字段
    Object.assign(form, emptyForm);

    // 最后再清除一次验证
    nextTick(() => {
      formRef.value?.clearValidate?.();
    });
  });
};

const handleCancel = async () => {
  isAdding.value = false;
  // 清空 form 对象的所有属性
  Object.keys(form).forEach((key) => delete form[key]);
  // 重新赋值 emptyForm 的字段
  Object.assign(form, emptyForm);

  // 等待 DOM 更新后清除验证
  await nextTick();
  formRef.value?.clearValidate?.();
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    const payload = { ...form };
    // 调用保存接口
    const apiFunction = isAdding.value ? zkgz_add : zkgz_edit;
    const res = await apiFunction(payload);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      //如果是新增就刷新列表，如果是编辑就不要刷新
      // if (isAdding.value) {
      // 切换是否启用时，需要刷新列表
        await refreshTable();
      // }
    }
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

    const res = await zkgz_delete({ id: selectedRow.value.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      // refreshTable 会自动处理选中状态和表单数据
      await refreshTable();
    }
  } catch (e) {
    // 用户取消
  }
};

onMounted(async () => {
  refreshTable(true);
});
</script>

<style scoped lang="scss"></style>
