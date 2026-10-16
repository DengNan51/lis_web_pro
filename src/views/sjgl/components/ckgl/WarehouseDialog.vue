<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";

const props = defineProps({ warehouses: { type: Array, required: true } });
const emit = defineEmits(["save"]);
const visible = ref(false);
const formRef = ref();
const form = ref({});
const levels = ["一级", "二级", "三级"];
const storageConditions = ["常温/阴凉储存", "常温避光", "2-8°", "-20°"];
const managers = ["A", "B", "C"];

// 表单保留原型字段和选项，编辑时补入原型列表中的现有值。
const formConfig = computed(() => [
  { type: "input", prop: "warehouseName", label: "仓库名称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入仓库名称" } },
  { type: "input", prop: "warehouseCode", label: "仓库编码", span: 12, labelPosition: "right", attrs: { placeholder: "请输入仓库编码" } },
  { type: "select", prop: "level", label: "层级", span: 12, labelPosition: "right", options: levels.map((value) => ({ label: value, value })), attrs: { placeholder: "请选择层级" }, events: { change: resetParent } },
  { type: "select", prop: "storageCondition", label: "存储条件", span: 12, labelPosition: "right", options: [...new Set([...storageConditions, form.value.storageCondition])].filter(Boolean).map((value) => ({ label: value, value })), attrs: { placeholder: "请选择存储条件" } },
  { type: "select", prop: "manager", label: "负责人", span: 12, labelPosition: "right", options: [...new Set([...managers, form.value.manager])].filter(Boolean).map((value) => ({ label: value, value })), attrs: { placeholder: "请选择负责人" } },
  { type: "input", prop: "phone", label: "联系方式", span: 12, labelPosition: "right", attrs: { placeholder: "请输入联系方式" } },
  { type: "select", prop: "parentWarehouse", label: "上级库房", span: 12, labelPosition: "right", hidden: form.value.level == "一级", options: [...new Set([...(form.value.level == "二级" ? ["中心库房"] : []), ...props.warehouses.filter((item) => item.id != form.value.id && item.level == levels[levels.indexOf(form.value.level) - 1]).map((item) => item.warehouseName)])].map((value) => ({ label: value, value })), attrs: { placeholder: "请选择上级库房", clearable: true } }
]);
// 一级库房没有上级，其余层级需选择上级库房。
const formRules = computed(() => ({
  warehouseName: [{ required: true, message: "请输入仓库名称", trigger: "blur" }],
  warehouseCode: [{ required: true, message: "请输入仓库编码", trigger: "blur" }],
  level: [{ required: true, message: "请选择层级", trigger: "change" }],
  storageCondition: [{ required: true, message: "请选择存储条件", trigger: "change" }],
  manager: [{ required: true, message: "请选择负责人", trigger: "change" }],
  parentWarehouse: [{ required: form.value.level != "一级", message: "请选择上级库房", trigger: "change" }]
}));

// 层级改变后清空上级库房，按三级库体系重新选择。
const resetParent = () => {
  form.value.parentWarehouse = "";
};

// 每次打开复制独立表单，关闭或取消时不改变列表数据。
const open = (row) => {
  form.value = row ? { ...row } : { id: "", warehouseName: "", warehouseCode: "", level: "", storageCondition: "", manager: "", phone: "", parentWarehouse: "", enabled: true };
  visible.value = true;
};

// 校验原型必填字段及仓库编码唯一性后提交页面内数据。
const save = () => {
  formRef.value.validate((valid) => {
    if (!valid) return;
    if (props.warehouses.some((item) => item.id != form.value.id && item.warehouseName == form.value.warehouseName)) {
      ElMessage.warning("仓库名称已存在");
      return;
    }
    const original = props.warehouses.find((item) => item.id == form.value.id);
    if (original && props.warehouses.some((item) => item.parentWarehouse == original.warehouseName && levels.indexOf(item.level) != levels.indexOf(form.value.level) + 1)) {
      ElMessage.warning("当前仓库存在下级库房，请保持上下级层级连续");
      return;
    }
    if (props.warehouses.some((item) => item.id != form.value.id && item.warehouseCode == form.value.warehouseCode)) {
      ElMessage.warning("仓库编码已存在");
      return;
    }
    emit("save", { ...form.value });
    visible.value = false;
  });
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="form.id ? '编辑仓库' : '新建仓库'" width="700px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24" />
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
