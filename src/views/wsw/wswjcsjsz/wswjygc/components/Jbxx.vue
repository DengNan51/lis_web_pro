<template>
  <div class="h-full w-full overflow-hidden px-2">
    <el-scrollbar>
      <div class="mb-2 text-[#666] flex items-center justify-end">
        <zy-button type="primary" @click="onSave" :icon="Plus" class="ml-auto">保存</zy-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="110px">
          <template #prevProcessId>
            <searchSelectVal
              v-model="form.prevProcessId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="wswjygc_getTableList"
              :sendData="{status: 1}"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.prevProcessId, tname: form.prevProcessName }]"
            />
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { reactive, watch, computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { wswjygc_update, wswjygc_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";
import { useFixedDicts } from "@/hooks/useDicts";

const { fixedDicts } = useFixedDicts(["WarningLevelEnum"]);
const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: "" }
});

const emit = defineEmits(["save"]);
const formRef = ref();

const emptyForm = {
  id: "",
  code: "",
  process: "",
  tname: "",
  prevProcessId: "",
  prevProcessName: "",
  level: "",
  tsort: "",
  reportFlag: 0,
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "检验过程", prop: "process", span: 12, attrs: { disabled: true } },
  { type: "input", label: "编码", prop: "code", span: 12, attrs: { disabled: true } },
  { type: "input", label: "显示名称", prop: "tname", span: 12, rules: [{ required: true, message: "请输入显示名称", trigger: "blur" }] },
  { type: "slot", label: "上级检验过程", prop: "prevProcessId", span: 12 },
  { type: "select", label: "重要级别", prop: "level", span: 12, options: fixedDicts.value.WarningLevelEnum, attrs: { labelKey: "name", valueKey: "value" } },
  { type: "input", label: "显示顺序", prop: "tsort", span: 12 },
  { type: "switch", label: "是否报告", prop: "reportFlag", span: 6, attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "状态", prop: "status", span: 6, attrs: { activeValue: 1, inactiveValue: 0 } }
]);

watch(
  () => props.leftTableItem,
  (val) => {
    formRef.value?.clearValidate?.();
    Object.assign(form, emptyForm, val || {});
  },
  { immediate: true, deep: true }
);

const getData = () => JSON.parse(JSON.stringify(form));

const onSave = async () => {
  try {
    await formRef.value?.validate?.();
    const { prevProcessName, ...submitData } = form;
    await wswjygc_update(submitData);
    ElMessage.success("保存成功");
    emit("save");
  } catch (e) {
    console.error("保存失败", e);
  }
};

defineExpose({ getData });
</script>

<style scoped></style>
