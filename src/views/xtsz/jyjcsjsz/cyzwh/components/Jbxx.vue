<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-17 14:28:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-01 11:44:45
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\cyzwh\components\Jcxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center justify-end pb-3">
      <el-button class="ml-2" type="primary" @click="onSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <template #sampleId="{ row }">
          <!-- <el-select v-model="form.sampleId" placeholder="请选择" clearable>
            <el-option v-for="item in tubeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select> -->
           <searchSelectVal
              v-model="form.sampleId"
              placeholder="请选择采样管"
              clearable
              class="w-[240px]"
              :httpFn="cygwh_getTableList"
              :sendData="{}"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="false"
              
            />
        </template>
      </CustomForm>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { cygwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false },
  leftTableItem: { type: Object, default: null }
});
// 与后端字段保持一致
const emptyForm = {
  id: "",
  code: "",
  tname: "",
  nameShort: "",
  sampleType: "",
  sampleId: null,
  specialty: null,
  printNum: 0,
  tsort: 0,
  status: 1
};
const form = reactive({ ...emptyForm });
const emits = defineEmits(["save", "delete", "reset"]);
const formRef = ref();
// 基础选项（可后续替换为字典接口）
const sampleTypeOptions = ref([
  { label: "血清", value: "1" },
  { label: "血浆", value: "2" }
]);
const tubeOptions = ref([
  { label: "真空采血管", value: 1 },
  { label: "普通试管", value: 2 }
]);
const specialtyOptions = ref([
  { label: "生化组", value: 1 },
  { label: "免疫组", value: 2 }
]);
const formConfig = computed(() => [
  { type: "input", label: "采样组名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入名称" } },
  { type: "select", label: "样本类型", span: 12, prop: "sampleType", rules: [{ required: true, message: "请选择", trigger: "change" }], options: sampleTypeOptions.value },
  { type: "input", label: "简称", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },

  { type: "slot", label: "采样管", span: 12, prop: "sampleId", rules: [{ required: true, message: "请选择", trigger: "change" }], options: tubeOptions.value },
  { type: "input-number", label: "排序", span: 12, prop: "tsort", rules: [{ required: false }], attrs: { placeholder: "请输入正整数", min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "select", label: "专业", span: 12, prop: "specialty", rules: [{ required: true, message: "请选择", trigger: "change" }], options: specialtyOptions.value },
  { type: "input-number", label: "打印份数", span: 12, prop: "printNum", rules: [{ required: false }], attrs: { placeholder: "请输入正整数", min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "input", label: "说明", span: 24, prop: "remark", attrs: { placeholder: "请输入说明" } },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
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
    if (row && row.id) {
      Object.assign(form, { ...emptyForm, ...row });
    } else {
      Object.assign(form, { ...emptyForm });
    }
  },
  { immediate: true, deep: true }
);
</script>

<style scoped></style>
