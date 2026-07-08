<!--
 * @Author: yxw 11459172412@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 基本信息
-->
<template>
  <div class="h-full w-full flex flex-col">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <template #instrumentId="{ formData }">
            <searchSelectVal
              v-model="form.instrumentId"
              placeholder="请选择仪器"
              clearable
              class="!w-[100%]"
              :httpFn="yqsz_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.instrumentId, tname: form.instrumentName }]"
              @change="
                (val, data) => {
                  form.instrumentName = data.tname;
                  handleChangeYqAndZkw();
                }
              "
            />
          </template>
          <template #qcMaterialId="{ formData }">
            <searchSelectVal
              v-model="form.qcMaterialId"
              placeholder="请选择质控物"
              clearable
              class="!w-[100%]"
              :httpFn="zkw_getTableList"
              :sendData="{ status: 1 }"
              label="qcName"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.qcMaterialId, qcName: form.qcMaterialName }]"
              @change="
                (val, data) => {
                  console.log(val, data, data.qcName);
                  form.qcMaterialName = data.qcName;
                  handleChangeYqAndZkw();
                }
              "
            >
              <template #default="{ row }">{{ row.qcName }} / {{ LOCAL_DICTS.ConcentrationLevelEnum.find((item) => item.value === row.concentrationLevel)?.label }} / {{ row.manufacturer }}</template>
            </searchSelectVal>
          </template>
          <template #qcFlag>
            <div class="flex items-center gap-3 w-full">
              <el-input v-model="form.qcFlag" placeholder="请输入质控标识" />
              <!-- 同行展示唯一性开关，明确作用于质控标识 -->
              <el-checkbox v-model="form.qcFlagUniqueFlag" :true-value="1" :false-value="0" class="shrink-0">是否唯一</el-checkbox>
            </div>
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
import { LOCAL_DICTS } from "@/stores/localDicts";
import {
  yqzkw_add,
  yqzkw_edit,
  zkw_getTableList //质控物分页查询
} from "@/api/server/zk/Zkjcsjwh.js";
import {
  yqsz_getTableList //仪器分页查询
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const emits = defineEmits(["save", "delete"]);

const formRef = ref();

// 表单数据
const emptyForm = {
  id: null,
  instrumentId: null, // 仪器ID
  instrumentName: "", // 仪器名称
  qcMaterialId: null, // 质控物ID
  qcMaterialName: "", // 质控物名称
  instrumentQcName: "", // 仪器质控物名称
  qcGroup: "", // 质控物分组
  instrumentModule: "", // 仪器模块
  qcFlag: "", // 质控标识
  qcFlagUniqueFlag: 1, // 质控标识是否唯一
  displayOrder: null, // 显示顺序
  status: 1, // 是否启用
  dailyAuditMode: 0, // 日审核模式
  dutyStartTime: "", // 日质控值班开始时间
  dutyEndTime: "" // 日质控值班结束时间
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "仪器选择",
    span: 12,
    prop: "instrumentId",
    options: [],
    rules: [{ required: true, message: "请选择仪器", trigger: "blur" }],
    attrs: { placeholder: "请选择仪器" }
  },
  {
    type: "slot",
    label: "质控物选择",
    span: 12,
    prop: "qcMaterialId",
    options: [],
    rules: [{ required: true, message: "请选择质控物", trigger: "blur" }],
    attrs: { placeholder: "请选择质控物" }
  },
  {
    type: "input",
    label: "仪器质控物名称",
    span: 12,
    prop: "instrumentQcName",
    rules: [{ required: true, message: "请输入仪器质控物名称", trigger: "blur" }],
    attrs: { placeholder: "请输入仪器质控物名称" }
  },
  {
    type: "input",
    label: "质控物分组",
    span: 12,
    prop: "qcGroup",
    attrs: { placeholder: "请输入质控物分组" }
  },
  {
    type: "input",
    label: "仪器模块",
    span: 12,
    prop: "instrumentModule",
    attrs: { placeholder: "请输入仪器模块" }
  },
  {
    type: "slot",
    label: "质控标识",
    span: 12,
    prop: "qcFlag"
  },
  {
    type: "input-number",
    label: "显示顺序",
    span: 12,
    prop: "displayOrder",
    attrs: { placeholder: "请输入显示顺序", min: 0, max: 9999, step: 1, stepStrictly: true }
  },
  {
    type: "switch",
    label: "是否启用",
    span: 12,
    prop: "status",
    attrs: { activeValue: 1, inactiveValue: 0 }
  }
]);

// 监听 selectedRow 变化
watch(
  () => props.selectedRow,
  (row) => {
    formRef.value?.clearValidate?.();
    if (row && row.id) {
      Object.assign(form, { ...emptyForm, ...row });
    } else {
      Object.assign(form, emptyForm);
    }
  },
  { immediate: true, deep: true }
);

// 重置表单
const reset = () => Object.assign(form, emptyForm);

// 保存
const handleSave = async () => { 
  try {
    await formRef.value?.validate?.();
    emits("save", { ...form });
  } catch (e) {
    console.error(e);
  }
};

// 删除
const handleDelete = () => {
  emits("delete");
};
const handleChangeYqAndZkw = () => {
  if (!props.selectedId && form.instrumentName && form.qcMaterialName) {
    form.instrumentQcName = form.instrumentName + "-" + form.qcMaterialName;
  }
};
defineExpose({ reset, formRef });
</script>

<style scoped lang="scss">
:deep(.el-form-item__label) {
  pointer-events: none; /* 禁止label接收任何鼠标事件（点击、hover等） */
  cursor: default; /* 鼠标移上label时显示默认光标，提示不可点击 */
}
</style>
