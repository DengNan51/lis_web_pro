<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="500px" :title="dialogTitle" :before-close="handleClose" destroy-on-close align-center>
    <div class="flex flex-col">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="mr-[40px]">
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="判断元素" prop="judgeElement" required>
              <el-input v-model="form.judgeElement" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="判断对象" prop="judgeObject" required>
              <el-select v-model="form.judgeObject" placeholder="请选择">
                 <el-option :label="item[1]" :value="item[0]"  v-for="item in Object.entries(objectObj)" :key="item[0]" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="判断方式" prop="judgeWay" required>
              <el-select v-model="form.judgeWay" placeholder="请选择">
                <el-option :label="item[1]" :value="item[0]"  v-for="item in Object.entries(methodObj)" :key="item[0]" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="值" prop="value" required>
              <el-input v-model="form.value" placeholder="请输入" />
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
import {
  gzgl_pd_update,
  gzgl_pd_save,
 } from "@/api/gzgl/gzgl.js"
const emits =defineEmits(['refresh']); 
const props = defineProps({
  ruleId: { type: String, default: '' },
});
const dialogVisible = ref(false);
const dialogTitle = ref('新增配置');
const rowData = ref({});
const formRef = ref(null);
const form = ref({
  judgeElement: '',//判断元素
  judgeObject: '',//判断对象
  judgeWay: '',//判断方式
  value: '',//判断值
  remark: '',//备注
  status: '1',//状态
});
const rules = {
  judgeElement: [{ required: true, message: '请输入判断元素', trigger: 'blur' }],
  judgeObject: [{ required: true, message: '请选择判断对象', trigger: 'change' }],
  judgeWay: [{ required: true, message: '请选择判断方式', trigger: 'change' }],
  value: [{ required: true, message: '请输入值', trigger: 'blur' }],
  remark: [{ required: false, message: '请输入说明', trigger: 'blur' }],
  status: [{ required: false }],
};

const objectObj = {
  '0':'诊断代码',
  '1':'诊断名称',
  // '2':'手术代码',
  // '3':'手术名称',
  '4':'年龄(按年)',
  '5':'年龄(按月)',
  '6':'年龄(按日)',
  '7':'项目代码',
  '8':'项目名称',
  '9':'机构等级',
  // '10':'病种编码',
  // '11':'病种名称',
  '12':'入院科室名称',
  '13':'出院科室名称',
  // '14':'开单科室名称',
  '15':'医疗类别',
  '16':'就诊类型',
  '17':'性别',
}
const methodObj = {
  '0':'匹配值',
  '1':'不匹配值',
  '2':'>',
  '3':'>=',
  '4':'<',
  '5':'<=',
  '6':'=',
  '7':'!=',
  '8':'在区间内',
  '9':'不在区间内',
}


//打开弹框
const openDialog = (type = 'add', row = {}) => {
  if (type === 'add') {
    dialogTitle.value = '新增判断';
    rowData.value = {};
    initForm()
  } else {
    dialogTitle.value = '编辑判断';
    rowData.value = _.cloneDeep(row) ;
    form.value =_.cloneDeep(row)
  }
  dialogVisible.value = true;
};
const initForm = () => { 
  form.value = {
      ruleId:props.ruleId,//规则id 
      elementId:'',//判断元素Id
      judgeElement: '',//判断元素
      judgeObject: '',//判断对象
      judgeWay: '',//判断方式
      value: '',//判断值
      remark: '',//备注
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
      // 这里可以emit事件或处理保存逻辑
      let funObj={
        gzgl_pd_save,
        gzgl_pd_update,
      }
      funObj[form.value.elementId?'gzgl_pd_update':'gzgl_pd_save']({...form.value,judgeObjectField:objectObj[form.value.judgeObject]}).then(res => { 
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
