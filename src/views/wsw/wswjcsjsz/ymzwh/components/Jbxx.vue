<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <el-scrollbar>
      <div class="flex items-center justify-end pb-2">
        <el-button type="primary" @click="onSave">保存</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm :form-config="formConfig" :form-data="form" :form-attrs="{ labelWidth: 100, gutter: 12 }" ref="formRef" />
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { ymgzwh_save } from "@/api/server/wsw/wswjcsz/wswjcsz";
const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) }, selectedId: { type: [String, Number], default: null } });
const emit = defineEmits(["save"]);

const formRef = ref();
const emptyForm = {
  id: null,
  tname: "",
  code: "",
  nameShort: "",
  quickCode: "",
  tsort: null,
  remark: "",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "药敏组名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "药敏组编码", span: 12, prop: "code" },
  { type: "input", label: "简称", span: 12, prop: "nameShort" },
  { type: "input", label: "快捷码", span: 12, prop: "quickCode" },
  { type: "input-number", label: "显示顺序", span: 12, prop: "tsort", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right", style: { width: "100%" } } },
  { type: "input", label: "备注", span: 12, prop: "remark" },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);

watch(
  () => props.leftTableItem,
  (val) => {
    Object.assign(form, emptyForm, val || {});
  },
  { immediate: true, deep: true }
);

const getData = () => JSON.parse(JSON.stringify(form));
const onSave = async () => {
  try {
    await formRef.value?.validate?.();
    const res = await ymgzwh_save(form);
    if (res.code === 0) {
      ElMessage.success("保存成功");
      emit("save");
    }
  } catch (e) {
    console.error("保存失败", e);
  }
};

defineExpose({ getData });
</script>

<style scoped></style>
