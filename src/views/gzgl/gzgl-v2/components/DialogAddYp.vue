<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="500px" :title="dialogTitle" :before-close="handleClose" destroy-on-close
    align-center>
    <div class="flex flex-col">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="mr-[40px]">
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="项目代码" prop="itemCode" required>
              <el-input v-model="form.itemCode" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="项目名称" prop="itemName">
              <el-input v-model="form.itemName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="判断公式" prop="formula">
              <el-input v-model="form.formula" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="逻辑类型" prop="type" required>
              <el-select v-model="form.type" placeholder="请选择">
                <el-option label="限制条件" value="1" />
                <el-option label="禁忌类型" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker v-model="form.effectiveDate" type="date" placeholder="请选择日期" style="width: 100%"
                value-format="YYYY-MM-DD" format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="失效日期" prop="expirationDate">
              <el-date-picker v-model="form.expirationDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD"
                placeholder="请选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="说明" prop="remark">
              <el-input v-model="form.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="状态" prop="status">
              <el-switch v-model="form.status" active-value="1" inactive-value="0" />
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
import dayjs from "dayjs";
import {
  gzgl_yp_update,
  gzgl_yp_save
} from "@/api/gzgl/gzgl.js"
import { ElMessage } from 'element-plus';
const emits = defineEmits(['refresh']);
const props = defineProps({
  ruleId: { type: String, default: '' },
});
const dialogVisible = ref(false);
const dialogTitle = ref('新增配置');
const rowData = ref({});
const formRef = ref(null);
const form = ref({
  itemCode: '',//项目代码
  itemName: '',//项目名称
  formula: '',//判断公式
  type: '',//逻辑类型
  effectiveDate: '',//生效日期
  expirationDate: '',//失效日期
  remark: '',//说明
  status: '1',//状态
});
const rules = {
  itemCode: [{ required: true, message: '请输入项目代码', trigger: 'blur' }],
  itemName: [{ required: false, message: '请输入项目名称', trigger: 'blur' }],
  formula: [{ required: false, message: '请输入判断公式', trigger: 'blur' }],
  type: [{ required: true, message: '请选择逻辑类型', trigger: 'change' }],
  effectiveDate: [{ required: false, message: '请输入生效日期', trigger: 'change' }],
  expirationDate: [{ required: false, message: '请输入失效日期', trigger: 'change' }],
  remark: [{ required: false, message: '请输入说明', trigger: 'blur' }],
  status: [{ required: false }],
};
//打开弹框
const openDialog = (type = 'add', row = {}) => {
  if (type === 'add') {
    dialogTitle.value = '新增药品';
    rowData.value = {};
    initForm()
  } else {
    dialogTitle.value = '编辑药品';
    //深拷贝
    rowData.value = _.cloneDeep(row);
    form.value = _.cloneDeep(row)
  }
  dialogVisible.value = true;
};
const initForm = () => {
  form.value = {
    ruleId: props.ruleId,//规则id 
    medicineId: '',//药品Id
    itemCode: '',//项目代码
    itemName: '',//项目名称
    formula: '',//判断公式
    type: '',//逻辑类型
    effectiveDate: '',//生效日期
    expirationDate: '',//失效日期
    remark: '',//说明
    status: '1',//状态
  }
};
// 关闭弹框
const handleClose = (done) => {
  done()
}

const submit = _.debounce(() => {
  save()
}, 300)

function save() {
  formRef.value.validate((valid) => {
    if (valid) {
      //校验:若生效日期和失效日期均不为空，则若失效日期<=生效日期，则提示:失效日期必须晚于生效日期
      // effectiveDate: '',//生效日期
      // expirationDate: '',//失效日期
      if (form.value.effectiveDate && form.value.expirationDate) {
        let effective = dayjs(form.value.effectiveDate);
        let expiration = dayjs(form.value.expirationDate);
        if (expiration.isSameOrBefore(effective, 'day')) {
          ElMessage.warning('失效日期必须晚于生效日期')
          return
        }
      }
      // 这里可以emit事件或处理保存逻辑
      let funObj = {
        gzgl_yp_save,
        gzgl_yp_update,
      }
      funObj[form.value.medicineId ? 'gzgl_yp_update' : 'gzgl_yp_save']({ ...form.value }).then(res => {
        emits('refresh');
        dialogVisible.value = false;
      })

    }
  });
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
