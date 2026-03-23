<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 新增/编辑试剂批号弹框
-->
<template>
  <el-dialog v-model="visible" :title="isAdding ? '新增试剂批号' : '编辑试剂批号'" width="600px" @close="handleClose" :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  sjjzy_addSjOrJzy, //新增试剂/校准液
  sjjzy_editSjOrJzy //编辑试剂/校准液
} from "@/api/server/zk/Zkjcsjwh";
const emit = defineEmits(["refresh"]);
const props = defineProps({});
const visible = ref(false);
const isAdding = ref(false);
const formRef = ref();

const emptyForm = {
  id: "",
  instrumentId: "",
  itemId: "",
  type: 0, // 0-试剂
  name: "",
  manufacturer: "",
  batchNo: "",
  expiryDate: "",
  startDate: "",
  endDate: "",
  isEnabled: 1,
  batchDescription: "",
  remark: "",
  shortCode: "",
  nameShort: "",
  abbreviation: ""
};
const form = reactive({
  ...emptyForm
});

const formConfig = computed(() => [
  {
    type: "input",
    label: "试剂名称",
    span: 12,
    prop: "name",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入试剂名称" }
  },
  {
    type: "input",
    label: "简称/别名",
    span: 12,
    prop: "abbreviation",
    attrs: { placeholder: "请输入简称" }
  },
  {
    type: "input",
    label: "厂商",
    span: 12,
    prop: "manufacturer",
    attrs: { placeholder: "请输入厂商" }
  },
  {
    type: "input",
    label: "拼音码",
    span: 12,
    prop: "nameShort",
    attrs: { placeholder: "请输入拼音码" }
  },
  {
    type: "input",
    label: "快捷码",
    span: 12,
    prop: "shortCode",
    attrs: { placeholder: "请输入快捷码" }
  },
  {
    type: "input",
    label: "试剂批号",
    span: 12,
    prop: "batchNo",
    attrs: { placeholder: "请输入试剂批号" }
  },
  {
    type: "date",
    label: "有效期",
    span: 12,
    prop: "expiryDate",
    attrs: { placeholder: "请选择有效期", format: "YYYY-MM-DD", valueFormat: "YYYY-MM-DD 00:00:00" }
  },
  {
    type: "date",
    label: "开始使用日期",
    span: 12,
    prop: "startDate",
    attrs: { placeholder: "请选择开始日期", format: "YYYY-MM-DD", valueFormat: "YYYY-MM-DD 00:00:00" }
  },
  {
    type: "date",
    label: "截止日期",
    span: 12,
    prop: "endDate",
    attrs: { placeholder: "请选择截止日期", format: "YYYY-MM-DD", valueFormat: "YYYY-MM-DD 00:00:00" }
  },
  {
    type: "select",
    label: "是否启用",
    span: 12,
    prop: "isEnabled",
    attrs: { placeholder: "请选择" },
    options: [
      { label: "启用", value: 1 },
      { label: "禁用", value: 0 }
    ]
  },
  {
    type: "input",
    label: "批号描述",
    span: 24,
    prop: "batchDescription",
    attrs: { placeholder: "请输入批号描述", type: "textarea", rows: 2 }
  },
  {
    type: "input",
    label: "备注",
    span: 24,
    prop: "remark",
    attrs: { placeholder: "请输入备注", type: "textarea", rows: 2 }
  }
]);

const openDialog = (data = {}) => {
  isAdding.value = !data.id;
  // 直接使用对象扩展，处理默认值
  Object.assign(form, {
    ...emptyForm,
    ...data // 直接覆盖
  });
  visible.value = true;
  formRef.value?.clearValidate?.();
};

const handleClose = () => {
  visible.value = false;
};

const handleSave = async () => {
  try {
    await formRef.value.validate();

    const payload = {
      ...form
    };

    let res;
    if (form.id) {
      // 编辑
      res = await sjjzy_editSjOrJzy({ ...payload, id: form.id });
    } else {
      // 新增
      res = await sjjzy_addSjOrJzy(payload);
    }

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      visible.value = false;
      emit("refresh");
    }
  } catch (e) {
    console.error(e);
    if (e !== "cancel") {
      // ElMessage.error("保存失败");
    }
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss"></style>
