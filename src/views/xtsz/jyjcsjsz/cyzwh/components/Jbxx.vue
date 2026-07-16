<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-17 14:28:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-20 14:29:00
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\cyzwh\components\Jcxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <el-scrollbar>
      <div class="flex items-center justify-end pb-3">
        <zy-button class="ml-2" type="primary" @click="onSave">保存</zy-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <template #sampleTubeId="{ formData }">
            <searchSelectVal
              v-model="form.sampleTubeId"
              placeholder="请选择采样管"
              clearable
              class="w-[240px]"
              :httpFn="cygwh_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.sampleTubeId, tname: form.sampleTubeName }]"
            />
          </template>
          <template #specialtyId="{ formData }">
            <searchSelectVal
              v-model="form.specialtyId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="zylxwh_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.specialtyId, tname: form.specialtyName }]"
            />
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { cygwh_getTableList, zylxwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "sample_type" //样本类型字典类型
]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false },
  leftTableItem: { type: Object, default: null }
});
// 与后端字段保持一致
const emptyForm = {
  id: "",
  tname: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  sampleType: "",
  sampleTubeId: "",
  sampleTubeName: "",
  specialtyId: "",
  specialtyName: "",
  printNum: 1,
  tsort: null,
  emerFlag: 0,
  status: 1,
  remark: ""
};
const form = reactive({ ...emptyForm });
const emits = defineEmits(["save", "delete", "reset"]);
const formRef = ref();

const formConfig = computed(() => [
  { type: "input", label: "采样组名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入名称" } },
  {
    type: "select",
    label: "样本类型",
    span: 12,
    prop: "sampleType",
    rules: [{ required: true, message: "请选择", trigger: "blur" }],
    options: dicts.value.sample_type,
    attrs: { valueKey: "value", labelKey: "name" }
  },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入", disabled: Boolean(props.selectedId) } },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 12, prop: "shortCode", attrs: { placeholder: "请输入" } },
  { type: "slot", label: "采样管", span: 12, prop: "sampleTubeId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  {
    type: "input-number",
    label: "显示序号",
    span: 12,
    prop: "tsort",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入正整数", min: 0, step: 1, precision: 0, controlsPosition: "right" }
  },
  { type: "slot", label: "专业", span: 12, prop: "specialtyId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  {
    type: "input-number",
    label: "打印份数",
    span: 12,
    prop: "printNum",
    rules: [{ required: false }],
    attrs: { placeholder: "请输入正整数", min: 0, step: 1, precision: 0, controlsPosition: "right" }
  },
  { type: "input", label: "说明", span: 12, prop: "remark", attrs: { placeholder: "请输入说明" }, rules: [{ required: false }] },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "急查标识", span: 12, prop: "emerFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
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

// 左侧行变更时回填表单；未选择则重置为空
watch(
  () => props.leftTableItem,
  (row) => {
    formRef.value?.clearValidate?.();
    Object.assign(form, { ...emptyForm, ...row });
  },
  { immediate: true, deep: true }
);
defineExpose({ formRef });
</script>

<style scoped></style>
