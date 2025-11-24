<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:10:58
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-19 09:35:41
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
      <template #calcExpr="{ item }">
          <div>
            <el-input v-model="item.calcExpr" placeholder="请输入" clearable>
              <template #append>
                <el-button type="primary" :icon="Edit" @click="openDialog_jsgs">添加</el-button>
              </template>
            </el-input>
          </div>
      </template>
      <template #realTimeCalc="{ item }">
        <span><el-checkbox v-model="item.realTimeCalc" label="实时计算" /></span>
      </template>
    </CustomForm>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { Edit } from "@element-plus/icons-vue";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const formRef = ref();
const emptyForm = {
  id: "",
  code: "",
  name: "",
  enName: "",
  abbr: "",
  unit: "",
  resultFormat: "数字",
  precision: 1,
  method: "",
  orderNo: 1,
  chargeable: false,
  clinicMeaning: "",
  major: "",
  price: 1,
  isReport: true,
  calcItem: false,
  calcExpr: "",
  realTimeCalc: false
};
const form = reactive({ ...emptyForm });

const majorOptions = [
  { label: "生化", value: "生化" },
  { label: "免疫", value: "免疫" }
];
const formatOptions = [
  { label: "数字", value: "数字" },
  { label: "字符", value: "字符" }
];
const methodOptions = [
  { label: "化学发光", value: "化学发光" },
  { label: "比色法", value: "比色法" }
];

const formConfig = computed(() => [
  { type: "input", label: "项目编码", span: 12, prop: "code", attrs: { disabled: true, placeholder: "保存后自动生成" } },
  { type: "input", label: "项目名称", span: 12, prop: "name", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "英文名称", span: 12, prop: "enName" },
  { type: "input", label: "快捷码", span: 12, prop: "abbr" },
  {
    type: "select",
    label: "单位",
    span: 12,
    prop: "unit",
    options: [
      { label: "/uL", value: "/uL" },
      { label: "mg/dL", value: "mg/dL" }
    ],
    rules: [{ required: false, message: "请选择", trigger: "change" }]
  },
  { type: "select", label: "结果格式", span: 12, prop: "resultFormat", options: formatOptions, rules: [{ required: false, message: "请选择", trigger: "change" }] },
  { type: "input", label: "精确度", span: 12, prop: "precision", attrs: { type: "number", min: 0 }, rules: [{ required: false, message: "请输入", trigger: "blur" }] },
  { type: "select", label: "检测方法", span: 12, prop: "method", options: methodOptions },
  { type: "input", label: "显示序号", span: 12, prop: "orderNo", attrs: { type: "number", min: 1 }, rules: [{ required: false, message: "请输入", trigger: "blur" }] },
  { type: "select", label: "专业", span: 12, prop: "major", options: majorOptions },
  { type: "input", label: "价格", span: 12, prop: "price", attrs: { type: "number", min: 0 } },
  { type: "input", label: "临床意义", span: 12, prop: "clinicMeaning" },
  {
    type: "radio",
    label: "项目类型",
    span: 12,
    prop: "type",
    options: [
      { label: "单项", value: "单项" },
      { label: "组合", value: "组合" },
      { label: "组套", value: "组套" }
    ]
  },
  { type: "switch", label: "是否收费", span: 12, prop: "chargeable" },
  { type: "switch", label: "是否报告项目", span: 12, prop: "isReport" },
  { type: "switch", label: "是否医嘱项目", span: 12, prop: "isOrder" },
  { type: "switch", label: "是否允许空值", span: 12, prop: "allowNull" },
  { span: 12 },
  { type: "switch", label: "是否计算项目", span: 6, prop: "calcItem" },
  { type: "input", label: "计算表达式", span: 12, prop: "calcExpr", attrs: { type: "text", placeholder: "根据公式或字段计算结果" } },
  { type: "slot",label: "", labelWidth:'10px',span:4, prop: "realTimeCalc", attrs: {} }
]);

watch(
  () => form.calcItem,
  (v) => {
    if (!v) form.calcExpr = "";
  }
);

const reset = () => Object.assign(form, emptyForm);
const handleSave = async () => {
  await formRef.value?.validate?.();
  // TODO: 保存 api
  // 模拟后端生成项目编码
  if (!form.code) form.code = `XM${Date.now().toString().slice(-6)}`;
  ElMessage.success("保存成功");
  emits("save");
};

defineExpose({ reset });
</script>

<style scoped></style>
