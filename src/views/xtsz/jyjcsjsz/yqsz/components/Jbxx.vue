<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-25 09:10:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-26 17:38:14
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center justify-end pb-3 gap-2">
      <el-button type="primary" @click="openPortConfig">仪器端口参数</el-button>
      <el-button class="ml-2" type="primary" @click="onSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
    </div>
    <DialogConfigYQ ref="dlgRef" :selectedId="props.selectedId"/>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import DialogConfigYQ from "./Dialog_config_yq.vue";
import { yqsz_save } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false },
  selectedRow: { type: Object, default: null }
});

const emit = defineEmits(["update:modelValue", "saved"]);
const dlgRef = ref(null);

const formRef = ref();
const form = reactive({
  id: null,
  code: null,
  tname: "",
  nameShort: "",
  groupId: null,
  specialtyId: null,
  computerName: "",
  communication: "",
  startNo: null,
  endNo: null,
  remark: "",
  bothwayFlag: 0,
  status: 1,
  isDelete: 0
});

const groupOptions = ref([
  { label: "化学发光", value: "hxfl" },
  { label: "生化", value: "sh" }
]);

const formConfig = computed(() => [
  { type: "input", label: "编码", span: 8, prop: "code", rules: [{ required: false, message: "请输入", trigger: "blur" }], attrs: { placeholder: "自动生成", disabled:true } },
  { type: "input", label: "仪器名称", span: 8, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "简称", span: 8, prop: "nameShort", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "所属小组", span: 8, prop: "groupId", rules: [{ required: true, message: "请选择", trigger: "change" }], attrs: { controlsPosition: "right", step: 1, min: 0 } },
  { type: "select", label: "专业", span: 8, prop: "specialtyId", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { controlsPosition: "right", step: 1, min: 0 } },
  { type: "input", label: "计算机名", span: 8, prop: "computerName", attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "通讯程序名称", span: 8, prop: "communication", attrs: { placeholder: "请输入内容" } },
  { type: "input-number", label: "起始样本号", span: 4, prop: "startNo", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "input-number", label: "截至样本号", span: 4, prop: "endNo", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "switch", label: "是否双向", span: 4, prop: "bothwayFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "是否启用", span: 4, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "input", label: "备注", span: 24, prop: "remark", attrs: { type: "textarea", rows: 2, placeholder: "请输入内容" } }
]);

const openPortConfig = () => {
  dlgRef.value?.open();
};

const onSave = async () => {
  try {
    await formRef.value?.validate?.();
    const payload = { ...form };
    const res = await yqsz_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      emit("saved");
    }
  } catch (e) {}
};

watch(
  () => props.selectedRow,
  (val) => {
    if (!val) {
      Object.assign(form, { id: null, code: null, tname: "", nameShort: "", groupId: null, specialtyId: null, computerName: "", communication: "", startNo: null, endNo: null, remark: "", bothwayFlag: 0, status: 1, isDelete: 0 });
      return;
    }
    Object.assign(form, {
      id: val.id ?? null,
      code: val.code ?? null,
      tname: val.tname ?? "",
      nameShort: val.nameShort ?? "",
      groupId: val.groupId ?? null,
      specialtyId: val.specialtyId ?? null,
      computerName: val.computerName ?? "",
      communication: val.communication ?? "",
      startNo: val.startNo ?? null,
      endNo: val.endNo ?? null,
      remark: val.remark ?? "",
      bothwayFlag: val.bothwayFlag ?? 0,
      status: val.status ?? 1,
      isDelete: val.isDelete ?? 0
    });
  },
  { immediate: true, deep: false }
);
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
