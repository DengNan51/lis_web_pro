<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="350px" :title="dialogTitle" :before-close="handleClose" destroy-on-close
    align-center>
    <div class="flex flex-col">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="mr-[40px]">
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="备注类型" prop="doct_opt_code" required>
              <el-select v-model="form.doct_opt_code" placeholder="备注说明">
                <el-option :label="item[1]" :value="item[0]" v-for="item in Object.entries(methodObj)" :key="item[0]" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="说明" prop="doct_opt_reason">
              <el-input v-model="form.doct_opt_reason" placeholder="请输入" maxlength="200" show-word-limit type="textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer flex justify-center">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">保 存</el-button>
      </div>
    </template>
  </el-dialog>

</template>

<script setup>

import { ref, reactive } from 'vue';
import _ from 'lodash';
import {
  ybsh_SetStatus,
} from '@/api/ybsh/ybsh.js';
const emits = defineEmits(['refresh']);
const props = defineProps({
  ruleId: { type: String, default: '' },
});
const dialogVisible = ref(false);
const dialogTitle = ref('疑点备注');
const rowData = ref({});
const formRef = ref(null);
const form = ref({
  doct_opt_code: '',//备注类型
  doct_opt_reason: '',//备注

});
const rules = {
  doct_opt_code: [{ required: true, message: '请选择备注类型', trigger: 'change' }],
  doct_opt_reason: [{ required: true, message: '请输入说明', trigger: 'blur' }],
};

const methodObj = {
  '1': '备案说明',
  '2': '检出错误',
}


//打开弹框
const openDialog = (type = 'add', row = {}) => {
  initForm()
  dialogVisible.value = true;
};
const initForm = () => {
  form.value = {
    doct_opt_code: '',//备注类型
    doct_opt_reason: '',//备注
  }
};
// 关闭弹框
const handleClose = (done) => {
  done()
  emits('refresh');
}
const submit = _.debounce(() => {
  save()
}, 300)

function save() {
  formRef.value.validate((valid) => {
    if (valid) {
      // 这里可以emit事件或处理保存逻辑
     changeHandelStatus({ ...rowData.value,...form.value},'2').then(res => {
        dialogVisible.value = false;
      })
    }
  });
}

const changeHandelStatus = (item,type='',cx='') => {
    let obj = cloneDeep(item)
    if(type)obj.opt_status=type
    if(cx)obj.revoke_status='1'
   ybsh_SetStatus(obj).then(res => { 
    console.log(res)
  })
}

defineExpose({
  openDialog,
});
</script>

<style scoped lang="scss">
.el-dialog {
  display: flex;
  flex-direction: column;

  .el-dialog__body {
    flex: 1;
  }
}
</style>
