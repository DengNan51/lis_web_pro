<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-25 09:10:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-27 17:32:00
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <el-scrollbar>
      <div class="flex items-center justify-end pb-3 gap-2">
        <!-- <el-button type="primary" @click="openPortConfig" :disabled="!props.selectedId">仪器端口参数</el-button> -->
        <zy-button class="ml-2" type="primary" @click="onSave">保存</zy-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <!-- 所述小组 -->
          <template #groupId="{ formData }">
            <searchSelectVal
              v-model="form.groupId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="jyzsz_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.groupId, tname: form.groupName }]"
            />
          </template>
          <!-- 专业 -->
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
    <DialogConfigYQ ref="dlgRef" :selectedId="props.selectedId" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import DialogConfigYQ from "./Dialog_config_yq.vue";
import { yqsz_save, zylxwh_getTableList, jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false },
  selectedRow: { type: Object, default: null }
});

const emit = defineEmits(["update:modelValue", "saved"]);
const dlgRef = ref(null);

const formRef = ref();
const form = reactive({
  id: "",
  tname: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  groupId: "",
  specialtyId: "",
  computerName: "",
  communication: "",
  startNo: "",
  endNo: "",
  remark: "",
  bothwayFlag: 0,
  status: 1,
  isDelete: 0
});

const formConfig = computed(() => [
  { type: "input", label: "编码", span: 8, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入", disabled: props.selectedId } },
  { type: "input", label: "简码", span: 8, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 8, prop: "shortCode", attrs: { placeholder: "请输入" } },
  { type: "input", label: "仪器名称", span: 8, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "slot", label: "所属小组", span: 8, prop: "groupId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "slot", label: "专业", span: 8, prop: "specialtyId", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "通讯程序地址", span: 8, prop: "computerName", rules: [{ required: form.bothwayFlag === 1, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "通讯程序名称", span: 8, prop: "communication", attrs: { placeholder: "请输入" } },
  { type: "input-number", label: "起始样本号", span: 4, prop: "startNo", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "input-number", label: "截至样本号", span: 4, prop: "endNo", attrs: { min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "switch", label: "是否双向", span: 4, prop: "bothwayFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "是否启用", span: 4, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "input", label: "备注", span: 24, prop: "remark", attrs: { type: "textarea", rows: 2, placeholder: "请输入" } }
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
    formRef.value?.clearValidate?.();
    if (!val) {
      Object.assign(form, { id: "", code: "", tname: "", nameShort: "", shortCode: "", groupId: "", specialtyId: "", computerName: "", communication: "", startNo: "", endNo: "", remark: "", bothwayFlag: 0, status: 1, isDelete: 0 });
      return;
    }
    Object.assign(form, val);
  },
  { immediate: true, deep: false }
);
defineExpose({ formRef });
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
