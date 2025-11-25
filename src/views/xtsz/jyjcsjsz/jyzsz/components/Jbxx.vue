<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-25 09:10:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-25 15:57:44
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\jyzsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <!-- 保存按钮 -->
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { jyzssz_save } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const formRef = ref();
// 与后端字段保持一致
const emptyForm = {
  id: "",
  code: "",
  tname: "",
  quickCode: "",
  enName: "",
  tsort: 0,
  spcialtyId: null,
  graphicFlag: 0,
  deliveryFlag: 0,
  spcialtyType: "",
  graphicType: "",
  deliveryUnit: "",
  principal: "",
  remark: "",
  tstatus: 1
};
const form = reactive({ ...emptyForm });

// 选项（如需，可替换为字典接口）
const spcialtyOptions = [
  { label: "生化", value: 1 },
  { label: "免疫", value: 2 }
];
const spcialtyTypeOptions = [{ label: "通用", value: "common" }];
const graphicTypeOptions = [{ label: "常规", value: "normal" }];
const deliveryUnitOptions = [
  { label: "外送单位1", value: "u1" },
  { label: "外送单位2", value: "u2" }
];

const formConfig = computed(() => [
  { type: "input", label: "检验组名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "小组编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "快捷码", span: 12, prop: "quickCode", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "英文名称", span: 12, prop: "enName" },
  { type: "input", label: "序号", span: 12, prop: "tsort" },
  { type: "select", label: "专业类型", span: 12, prop: "spcialtyId", options: spcialtyOptions, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "switch", label: "显示图形", span: 12, prop: "graphicFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "select", label: "专业功能类型", span: 12, prop: "spcialtyType", options: spcialtyTypeOptions, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "switch", label: "外送组", span: 12, prop: "deliveryFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "select", label: "专业功能界面", span: 12, prop: "graphicType", options: graphicTypeOptions, rules: [{ required: true, message: "请选择", trigger: "change" }] },
  { type: "switch", label: "启用", span: 12, prop: "tstatus", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "select", label: "外送单位", span: 12, prop: "deliveryUnit", options: deliveryUnitOptions, attrs: { placeholder: "请选择" }, rules: [{ required: form.tstatus === 1, message: "请选择", trigger: "change" }] },
  { type: "input", label: "小组描述", span: 12, prop: "remark" },
  { type: "input", label: "负责人", span: 12, prop: "principal" }
]);

// 回填：选中行变化时更新表单
watch(
  () => props.selectedRow,
  (row) => {
    if (row && row.id) {
      Object.assign(form, { ...emptyForm, ...row });
    } else {
      Object.assign(form, emptyForm);
    }
  },
  { immediate: true, deep: true }
);

const reset = () => Object.assign(form, emptyForm);
const handleSave = async () => {
  await formRef.value?.validate?.();
  const res = await jyzssz_save({ ...form });
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    emits("save");
  }
};
// expose
defineExpose({ reset });
</script>

<style scoped></style>
