<!--
 * @Description: 新增/编辑批号弹框
-->
<template>
  <el-dialog 
    v-model="dialogVisible" 
    :title="isEdit ? '编辑批号' : '新增批号'" 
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
const currentZkwId = ref('');

// 表单数据
const emptyForm = {
  id: '',
  zkwId: '',          // 质控物ID
  phName: '',         // 批号名称
  validDate: '',      // 有效日期
  startUseDate: '',   // 开始使用日期
  endDate: ''         // 截至日期
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  { 
    type: 'input', 
    label: '批号名称', 
    span: 12, 
    prop: 'phName', 
    rules: [{ required: true, message: '请输入批号名称', trigger: 'blur' }],
    attrs: { placeholder: '请输入' }
  },
  { 
    type: 'date', 
    label: '有效日期', 
    span: 12, 
    prop: 'validDate', 
    rules: [{ required: true, message: '请选择有效日期', trigger: 'blur' }],
    attrs: { 
      placeholder: '请选择',
      type: 'date',
      valueFormat: 'YYYY/MM/DD'
    }
  },
  { 
    type: 'date', 
    label: '开始使用日期', 
    span: 12, 
    prop: 'startUseDate', 
    rules: [{ required: true, message: '请选择开始使用日期', trigger: 'blur' }],
    attrs: { 
      placeholder: '请选择',
      type: 'date',
      valueFormat: 'YYYY/MM/DD'
    }
  },
  { 
    type: 'date', 
    label: '截至日期', 
    span: 12, 
    prop: 'endDate', 
    rules: [{ required: true, message: '请选择截至日期', trigger: 'blur' }],
    attrs: { 
      placeholder: '请选择',
      type: 'date',
      valueFormat: 'YYYY/MM/DD'
    }
  }
]);

/**
 * 打开弹框
 * @param {Object} row - 编辑时传入的行数据
 * @param {String|Number} zkwId - 质控物ID
 */
const open = (row = null, zkwId = '') => {
  isEdit.value = !!row;
  currentZkwId.value = zkwId;
  
  if (row) {
    Object.assign(form, row);
  } else {
    Object.assign(form, { ...emptyForm, zkwId });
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
    
    // 确保 zkwId 存在
    if (!form.zkwId && currentZkwId.value) {
      form.zkwId = currentZkwId.value;
    }
    
    // TODO: 调用保存接口
    // const res = await api.ph_save(form);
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
  currentZkwId.value = '';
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

