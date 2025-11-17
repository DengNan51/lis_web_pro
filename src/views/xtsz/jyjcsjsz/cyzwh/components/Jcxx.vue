<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-17 14:28:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-17 16:49:49
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\cyzwh\components\Jcxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center justify-end pb-3">
      <el-button type="danger" plain @click="$emit('delete')" :disabled="disabledDelete">删除</el-button>
      <el-button class="ml-2" @click="onReset">重置</el-button>
      <el-button class="ml-2" type="primary" @click="onSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false }
});
const emptyForm = {
  id: "",
  // 采样组名称
  name: "",
  // 简称
  abbr: "",
  // 样本类型
  sampleType: "",
  // 采样管
  tubeId: "",
  // 排序
  orderNo: "",
  // 专业
  profession: "",
  // 打印份数
  printCount: null,
  // 说明
  description: "",
  // 启用
  enabled: true
};
const form = reactive({ ...emptyForm });
const emits = defineEmits(["save", "delete", "reset"]);
const formRef = ref();
const sampleTypeOptions = ref([
  { label: "血清", value: "血清" },
  { label: "血浆", value: "血浆" }
]);
const tubeOptions = ref([
  { label: "真空采血管", value: "tube1" },
  { label: "普通试管", value: "tube2" }
]);
const professionOptions = ref([
  { label: "生化组", value: "生化组" },
  { label: "免疫组", value: "免疫组" }
]);
const formConfig = computed(() => [
  { type: "input", label: "采样组名称", span: 12, prop: "name", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "样本类型", span: 12, prop: "sampleType", rules: [{ required: true, message: "请选择", trigger: "change" }], options: sampleTypeOptions.value },
  { type: "input", label: "简称", span: 12, prop: "abbr", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "采样管", span: 12, prop: "tubeId", rules: [{ required: true, message: "请选择", trigger: "change" }], options: tubeOptions.value },
  { type: "input", label: "排序", span: 12, prop: "orderNo", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "专业", span: 12, prop: "profession", rules: [{ required: true, message: "请选择", trigger: "change" }], options: professionOptions.value },
  { type: "input-number", label: "打印份数", span: 12, prop: "printCount", rules: [{ required: false, message: "请输入正整数", trigger: "change" }], attrs: { placeholder: "请输入正整数", min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "input", label: "说明", span: 12, prop: "description", attrs: { placeholder: "请输入内容" } },
  { type: "switch", label: "启用", span: 12, prop: "enabled" }
]);

const onSave = async () => {
  try {
    await formRef.value?.validate?.();
    emits("save", { ...form });
  } catch (e) {
    // 校验失败不提交
  }
};

const onReset = () => {
  formRef.value?.resetFields?.();
  Object.assign(form, { ...emptyForm });
  emits("reset");
};

// 加载详情（Mock）：selectedId 变化时刷新表单
watch(
  () => props.selectedId,
  (val) => {
    if (val) {
      // TODO: 替换为接口 detail(val)
      Object.assign(form, { ...emptyForm, id: val, name: `采样组-${val}`, enabled: true });
    } else {
      Object.assign(form, { ...emptyForm });
    }
  },
  { immediate: true }
);
</script>

<style scoped></style>
