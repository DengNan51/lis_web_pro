<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-25 09:10:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-26 16:34:21
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\jyzsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <!-- 保存按钮 -->
        <zy-button type="primary" @click="handleSave">保存</zy-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px">
          <template #spcialtyId="{ formData }">
            <searchSelectVal
              v-model="form.spcialtyId"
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
              :defaults="[{ id: form.spcialtyId, tname: form.spcialtyName }]"
            />
          </template>
          <!-- 外送单位 -->
          <template #deliveryUnit="{ formData }">
            <searchSelectVal
              v-model="form.deliveryUnit"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="getPrganizationPage"
              :sendData="{ regionalLabCategory: 1, status: 1, excludeCurrent: 1 }"
              label="orgName"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.deliveryUnit, orgName: form.deliveryUnitName }]"
            />
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { jyzssz_save, zylxwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const zygnlxOptions = ref([
  {
    label: "通用",
    value: "1",
    children: [
      {
        label: "常规",
        value: "5"
      }
    ]
  },
  {
    label: "微生物",
    value: "2",
    children: [
      {
        label: "涂片",
        value: "3"
      },
      {
        label: "培养鉴定",
        value: "4"
      },
      {
        label: "药敏",
        value: "5"
      },
      {
        label: "全过程",
        value: "1"
      }
    ]
  },
  {
    // 细胞学
    label: "细胞学",
    value: "3",
    children: [
      {
        label: "干细胞",
        value: "10"
      },
      {
        label: "细胞形态学",
        value: "11"
      }
    ]
  },
  {
    label: "酶免",
    value: "4",
    children: [
      {
        label: "酶免",
        value: "12"
      }
    ]
  }
]);

const emits = defineEmits(["save"]);
// const { fixedDicts } = useFixedDicts([
//   "TestGroupSpecialtyTypeEnum", //专业功能类型
//   "TestGroupSpecialtyUIEnum" //专业功能界面
// ]);
const { dicts } = useDicts([]);
const formRef = ref();
// 与后端字段保持一致
const emptyForm = {
  id: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  tname: "",
  enName: "",
  tsort: "",
  spcialtyId: "",
  graphicFlag: 1,
  deliveryFlag: 0,
  spcialtyType: "",
  graphicType: "",
  deliveryUnit: "",
  deliveryUnitName: "",
  principal: "",
  remark: "",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "检验组名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入", disabled: props.selectedId } },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 12, prop: "shortCode", attrs: { placeholder: "请输入" } },
  { type: "input", label: "英文名称", span: 12, prop: "enName" },
  { type: "input", label: "显示序号", span: 12, prop: "tsort", attrs: { type: "number", placeholder: "请输入", min: 0, step: 1, precision: 0, controlsPosition: "right" } },
  { type: "slot", label: "专业类型", span: 12, prop: "spcialtyId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "switch", label: "显示图形", span: 12, prop: "graphicFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  {
    type: "select",
    label: "专业功能类型",
    span: 12,
    prop: "spcialtyType",
    options: zygnlxOptions.value,
    rules: [{ required: true, message: "请选择", trigger: "blur" }],
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" },
    events: {
      change: (val) => {
        form.graphicType = "";
      }
    }
  },
  { type: "switch", label: "外送组", span: 12, prop: "deliveryFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  {
    type: "select",
    label: "专业功能界面",
    span: 12,
    prop: "graphicType",
    options: zygnlxOptions.value?.find((item) => item.value === form.spcialtyType)?.children || [],
    rules: [{ required: true, message: "请选择", trigger: "blur" }],
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" }
  },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "slot", label: "外送单位", span: 12, prop: "deliveryUnit", attrs: { placeholder: "请选择" }, rules: [{ required: form.deliveryFlag === 1, message: "请选择", trigger: "blur" }] },
  { type: "input", label: "小组描述", span: 12, prop: "remark" },
  { type: "input", label: "负责人", span: 12, prop: "principal" },
  { type: "input", label: "报告模板名称", span: 12, prop: "printTemplate", attrs: { placeholder: "请输入" } }
]);

// 回填：选中行变化时更新表单
watch(
  () => props.selectedRow,
  (row) => {
    console.log(row, "rowww");
    formRef.value?.clearValidate?.();
    if (row) {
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
  ElMessage.success("保存成功");
  emits("save");
};
// expose
defineExpose({ reset, formRef });
</script>

<style scoped></style>
