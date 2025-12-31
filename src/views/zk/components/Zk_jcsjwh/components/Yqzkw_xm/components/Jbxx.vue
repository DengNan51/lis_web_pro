<!--
 * @Author: yxw 11459172412@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 基本信息
-->
<template>
  <div class="h-full w-full flex flex-col">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
});

const emits = defineEmits(["save", "delete"]);

const formRef = ref();

// 表单数据
const emptyForm = {
  id: "",
  zkwName: "", // 质控物名称
  manufacturer: "", // 厂家
  shortName: "", // 简称
  concentrationLevel: "", // 浓度水平
  standardCode: "", // 标准编码
  isUsed: 1 // 是否使用
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  {
    type: "select",
    label: "仪器选择",
    span: 12,
    prop: "specialtyId",
    options: [],
    rules: [{ required: true, message: "请选择仪器", trigger: "blur" }],
    attrs: { placeholder: "请选择仪器", disabled: true }
  },
  {
    type: "select",
    label: "质控物选择",
    span: 12,
    prop: "standardId",
    options: [],
    rules: [{ required: true, message: "请选择质控物", trigger: "blur" }],
    attrs: { placeholder: "请选择质控物", disabled: true }
  },
  {
    type: "input",
    label: "仪器质控物名称",
    span: 12,
    prop: "zkwName",
    rules: [{ required: true, message: "请输入质控物名称", trigger: "blur" }],
    attrs: { placeholder: "请输入质控物名称" }
  },
  {
    type: "input",
    label: "质控物分组",
    span: 12,
    prop: "qcGroupName",
    rules: [{ required: true, message: "请输入质控物分组", trigger: "blur" }],
    attrs: { placeholder: "请输入质控物分组" }
  },
  {
    type: "input",
    label: "仪器模块",
    span: 12,
    prop: "instrumentModule",
    attrs: { placeholder: "请输入仪器模块" }
  },
  {
    type: "input",
    label: "质控标识",
    span: 12,
    prop: "standardFlag",
    attrs: { placeholder: "请输入质控标识" }
  },
  {
    type: "input",
    label: "显示顺序",
    span: 12,
    prop: "displayOrder",
    attrs: { type: "number", placeholder: "请输入显示顺序" }
  },
  {
    type: "switch",
    label: "是否启用",
    span: 12,
    prop: "isUsed",
    attrs: { activeValue: 1, inactiveValue: 0 }
  }
]);

// 监听 selectedRow 变化
watch(
  () => props.selectedRow,
  (row) => {
    formRef.value?.clearValidate?.();
    if (row && row.id) {
      Object.assign(form, { ...emptyForm, ...row });
    } else {
      Object.assign(form, emptyForm);
    }
  },
  { immediate: true, deep: true }
);

// 重置表单
const reset = () => Object.assign(form, emptyForm);

// 保存
const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    // TODO: 调用保存接口
    emits("save", { ...form });
  } catch (e) {
    console.error(e);
  }
};

// 删除
const handleDelete = () => {
  emits("delete");
};

defineExpose({ reset, formRef });
</script>

<style scoped></style>
