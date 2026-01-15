<!--
 * @Description: 新增/编辑质控物弹框
-->
<template>
  <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑质控物' : '新增质控物'" width="650px" :close-on-click-modal="false" @closed="handleClosed">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  zkw_add, //新增质控物
  zkw_edit //编辑质控物
} from "@/api/server/zk/Zkjcsjwh.js";
import { useFixedDicts } from "@/hooks/useDicts";
import { LOCAL_DICTS } from "@/stores/localDicts";
const { fixedDicts } = useFixedDicts([
  // "ConcentrationLevelEnum " //浓度水平
]);
const emits = defineEmits(["success"]);

const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref();

// 表单数据（字段映射匹配接口文档）
const emptyForm = {
  id: "",
  qcName: "", // 质控物名称
  qcCode: "", // 编码
  nameShort: "", // 简称
  manufacturer: "", // 厂家
  concentrationLevel: "", // 浓度水平
  status: 1 // 启用状态（1-启用，0-禁用）
};

const form = reactive({ ...emptyForm });

// 表单配置（字段映射匹配接口文档）
const formConfig = computed(() => [
  {
    type: "input",
    label: "质控物名称",
    span: 12,
    prop: "qcName",
    rules: [{ required: true, message: "请输入质控物名称", trigger: "blur" }],
    attrs: { placeholder: "请输入" }
  },
  {
    type: "input",
    label: "编码",
    span: 12,
    prop: "qcCode",
    rules: [{ required: false, message: "请输入编码", trigger: "blur",placeholder: "自动生成" }],
    attrs: { placeholder: "请输入", disabled: true }
  },
  {
    type: "input",
    label: "简称",
    span: 12,
    prop: "nameShort",
    rules: [{ required: false, message: "请输入简称", trigger: "blur" }],
    attrs: { placeholder: "请输入" }
  },
  {
    type: "input",
    label: "厂家",
    span: 12,
    prop: "manufacturer",
    rules: [{ required: false, message: "请输入厂家", trigger: "blur" }],
    attrs: { placeholder: "请输入" }
  },
  {
    type: "select",
    label: "浓度水平",
    span: 12,
    prop: "concentrationLevel",
    rules: [{ required: false, message: "请选择浓度水平", trigger: "change" }],
    attrs: { placeholder: "请选择", labelKey: "name", valueKey: "value",clearable: true },
    options: LOCAL_DICTS.ConcentrationLevelEnum
  },
  {
    type: "switch",
    label: "启用",
    span: 12,
    prop: "status",
    attrs: { activeValue: 1, inactiveValue: 0 }
  }
]);

/**
 * 打开弹框
 * @param {Object} row - 编辑时传入的行数据
 */
const open = (row = null) => {
  isEdit.value = !!row;
  if (row) {
    Object.assign(form, row);
  } else {
    Object.assign(form, emptyForm);
  }
  dialogVisible.value = true;
  formRef.value?.clearValidate?.();
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    await formRef.value.validate();

    // 调用新增/编辑接口
    const apiFunction = isEdit.value ? zkw_edit : zkw_add;
    const res = await apiFunction(form);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      dialogVisible.value = false;
      emits("success");
    }
  } catch (e) {
    console.error("保存失败:", e);
  }
};

/**
 * 弹框关闭回调
 */
const handleClosed = () => {
  Object.assign(form, emptyForm);
  formRef.value?.clearValidate?.();
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
