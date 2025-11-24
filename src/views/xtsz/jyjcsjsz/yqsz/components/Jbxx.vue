<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center justify-end pb-3 gap-2">
      <el-button type="primary" @click="openPortConfig">仪器端口参数</el-button>
      <el-button class="ml-2" type="primary" @click="onSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
    </div>
    <DialogConfigYQ ref="dlgRef" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import DialogConfigYQ from "./Dialog_config_yq.vue";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false }
});
const emit = defineEmits(["update:modelValue", "saved"]);
const dlgRef = ref(null);

const formRef = ref();
const form = reactive({
  id: "",
  yqbm: "",
  yqmc: "",
  yqjc: "",
  group: "",
  major: "",
  computer: "",
  channelNo: "",
  startSample: 1,
  maxSample: 1,
  duplex: false,
  enabled: true,
  remark: ""
});

const groupOptions = ref([
  { label: "化学发光", value: "hxfl" },
  { label: "生化", value: "sh" }
]);

const formConfig = computed(() => [
  { type: "input", label: "仪器编码", span: 12, prop: "yqbm", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容",disabled:true } },
  { type: "input", label: "仪器名称", span: 12, prop: "yqmc", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "简称", span: 12, prop: "yqjc", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "所属小组", span: 12, prop: "group", options: groupOptions.value, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "input", label: "专业", span: 12, prop: "major", attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "计算机名", span: 12, prop: "computer", attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "通讯程序名称", span: 12, prop: "prog", attrs: { placeholder: "请输入内容" } },
  { type: "input-number", label: "起始样本号", span: 12, prop: "startSample", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "input-number", label: "截至样本号", span: 12, prop: "maxSample", attrs: { min: 1, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "switch", label: "是否双向", span: 12, prop: "duplex" },
  { type: "switch", label: "是否启用", span: 12, prop: "enabled" },
  { type: "input", label: "备注", span: 24, prop: "remark", attrs: { type: "textarea", rows: 2, placeholder: "请输入内容" } }
]);

const openPortConfig = () => {
  dlgRef.value?.open();
};

const onSave = async () => {
  try {
    await formRef.value?.validate?.();
    ElMessage.success("保存成功");
    emit("saved");
  } catch (e) {}
};
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
