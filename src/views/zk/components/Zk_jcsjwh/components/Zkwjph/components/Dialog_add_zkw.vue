<!--
 * @Description: 新增/编辑质控物弹框
-->
<template>
  <el-dialog 
    v-model="dialogVisible" 
    :title="isEdit ? '编辑质控物' : '新增质控物'" 
    width="650px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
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
import { ref, reactive, computed } from 'vue';
import { ElMessage } from 'element-plus';
import CustomForm from '@/components/CustomForm/index.vue';

const emits = defineEmits(['success']);

const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref();

// 表单数据
const emptyForm = {
  id: '',
  zkwName: '',         // 质控物名称
  standardCode: '',    // 标准编码
  shortName: '',       // 简称
  manufacturer: '',    // 厂家
  concentrationLevel: 'H',  // 浓度水平
  isUsed: 1           // 启用状态
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  { 
    type: 'input', 
    label: '质控物名称', 
    span: 12, 
    prop: 'zkwName', 
    rules: [{ required: true, message: '请输入质控物名称', trigger: 'blur' }],
    attrs: { placeholder: '请输入' }
  },
  { 
    type: 'input', 
    label: '标准编码', 
    span: 12, 
    prop: 'standardCode', 
    rules: [{ required: true, message: '请输入标准编码', trigger: 'blur' }],
    attrs: { placeholder: '请输入' }
  },
  { 
    type: 'input', 
    label: '简称', 
    span: 12, 
    prop: 'shortName', 
    attrs: { placeholder: '请输入' }
  },
  { 
    type: 'input', 
    label: '厂家', 
    span: 12, 
    prop: 'manufacturer', 
    attrs: { placeholder: '请输入' }
  },
  { 
    type: 'select', 
    label: '浓度水平', 
    span: 12, 
    prop: 'concentrationLevel', 
    rules: [{ required: true, message: '请选择浓度水平', trigger: 'blur' }],
    attrs: { placeholder: '请选择' },
    options: [
      { label: 'L', value: 'L' },
      { label: 'M', value: 'M' },
      { label: 'H', value: 'H' }
    ]
  },
  { 
    type: 'switch', 
    label: '启用', 
    span: 12, 
    prop: 'isUsed', 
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
    
    // TODO: 调用保存接口
    // const res = await api.zkw_save(form);
    // if (res?.code === 0 || res?.code === 200) {
      ElMessage.success('保存成功');
      dialogVisible.value = false;
      emits('success');
    // }
  } catch (e) {
    console.error('表单验证失败:', e);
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

