<template>
  <div class="h-full w-full overflow-hidden px-2">
    <el-scrollbar>
      <div class="mb-2 text-[#666]">
        检验过程基本信息
        <el-button type="primary" @click="save" :icon="Plus" class="ml-auto">保存</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="110px" />
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { reactive, watch, computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { wswjygc_update } from "@/api/server/wsw/wswjcsz/wswjcsz";

const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: "" }
});
const emit = defineEmits(["save"]);
const formRef = ref();
const form = reactive({
  id: "",
  code: "",
  tname: "",
  prevProcessId: null,
  level: null,
  tsort: null,
  reportFlag: null,
  status: null
});

const formConfig = computed(() => [
  { type: "input", label: "编码", prop: "code", span: 12 },
  { type: "input", label: "显示名称", prop: "tname", span: 12, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "上级检验过程ID", prop: "prevProcessId", span: 12 },
  { type: "input", label: "重要级别", prop: "level", span: 12 },
  { type: "input", label: "显示顺序", prop: "tsort", span: 12 },
  { type: "switch", label: "是否报告", prop: "reportFlag", span: 6, activeValue: 1, inactiveValue: 0 },
  { type: "switch", label: "状态", prop: "status", span: 6, activeValue: 1, inactiveValue: 0 }
]);

watch(
  () => props.leftTableItem,
  (v) => {
    Object.assign(form, {
      id: v?.id || "",
      code: v?.code || "",
      tname: v?.tname || "",
      prevProcessId: v?.prevProcessId || null,
      level: v?.level || null,
      tsort: v?.tsort || null,
      reportFlag: v?.reportFlag ?? null,
      status: v?.status ?? null
    });
  },
  { immediate: true, deep: true }
);

const getData = async () => {
  await formRef.value?.validate?.();
  return { ...form };
};

const save = async () => {
  try {
    await formRef.value?.validate?.();
    const res = await wswjygc_update({
      id: form.id,
      code: form.code,
      tname: form.tname,
      prevProcessId: form.prevProcessId,
      level: form.level,
      tsort: form.tsort,
      reportFlag: form.reportFlag,
      status: form.status
    });
    ElMessage.success("保存成功");
    emit("save");
  } catch (e) {
    console.error("保存失败", e);
  }
};

defineExpose({ getData });
</script>

<style scoped></style>
