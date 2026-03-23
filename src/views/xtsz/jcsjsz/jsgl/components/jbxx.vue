<template>
  <div class="jbxx">
    <div class="flex justify-between items-center mb-3">
      <div class="text-sm font-semibold leading-[22px]">新增/编辑角色信息</div>
      <zy-button type="primary" @click="handleAddRole">保存</zy-button>
    </div>
    <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" />
  </div>
</template>
<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  addRow, //新增角色
  updateRole //修改角色
} from "@/api/server/xtsz/jcsjsz/jsgl.js";

const props = defineProps({
  params: { type: Object, default: () => ({}) } // 基础数据参数
});
const emit = defineEmits(["refreshRoleList"]);

const formRef = ref(null);
const formData = reactive({
  id: '',
  roleCode: "",
  roleName: "",
  description: "",
  status: "1"
});

// CustomForm 配置
const formConfig = computed(() => [
  { type: "input", label: "编码", span: 12, prop: "roleCode", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "角色名称", span: 12, prop: "roleName", rules: [{ required: true, message: "请输入角色名称", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "描述", span: 24, prop: "description", attrs: { placeholder: "请输入", type: "textarea" } },
  { type: "switch", label: "是否启用", span: 12, prop: "status", attrs: { activeValue: "1", inactiveValue: "0" } }
]);

//保存
const handleAddRole = async () => {
  console.log(formData.id, 'formData.id');
  try {
    await formRef.value.validate();
    if (formData.id) {
      console.log('编辑');
      //编辑
      const res = await updateRole({ ...formData });
      if (res.code == "200") {
        ElMessage.success("编辑成功");
        emit("refreshRoleList"); // 通知父级刷新列表
      }
    } else {
      console.log('新增');
      // 新增
      const payload = { ...formData };
      delete payload.id;
      const res = await addRow(payload);
      if (res.code == "200") {
        ElMessage.success("新增成功");
        emit("refreshRoleList"); // 通知父级刷新列表
      }
    }
  } catch (e) {
    console.error(e);
  }
};

// 监听 props.params.currentRow 的变化，自动同步到 formData
watch(() => props.params.currentRow, (newRow) => {
  if (newRow) {
  formRef.value?.clearValidate?.();
    const row = { ...newRow };
    row.status = row.status + '';
    Object.assign(formData, row);
  } else {
    // 如果是空值，可以重置表单
    formData.id = '';
    formData.roleCode = '';
    formData.roleName = '';
    formData.description = '';
    formData.status = '1';
  }
}, { immediate: true, deep: true });
</script>