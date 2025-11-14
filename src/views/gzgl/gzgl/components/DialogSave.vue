<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="500px" :title="dialogTitle" :before-close="handleClose" destroy-on-close>
    <div class="flex flex-col">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="mr-[40px]">
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="操作类型：" prop="type" required>
              <el-select v-model="form.type" placeholder="请选择">
                <el-option v-for="(item,index) in dictsData.logType" :label="item.value" :value="item.key" v-show="item.key!=='5'" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="变更内容：" prop="content">
              <el-input v-model="form.content"    :autosize="{ minRows: 2, maxRows: 4 }" type="textarea" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="操作人：" prop="status">
              <span>{{ store_sso.ssoData?.data?.nickName}}</span>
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
  gzgl_zcgz,//暂存
} from '@/api/gzgl/gzgl'
//store
import {useSso} from '@/stores/sso.js'
const store_sso=useSso();
const emits =defineEmits(['save']); 
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {},
  },
  openType: {
    type: String,
    default: 'add',
  },
});
const allData = defineModel('allData')
const chooseTempData = defineModel('chooseTempData')
const dialogVisible = ref(false);
const dialogTitle = ref('调整记录');
const rowData = ref({});
const formRef = ref(null);
const form = ref({
  type: '',
  content: '',
});
const rules = {
  type: [{ required: true, message: '请选择操作类型', trigger: 'change' }],
};

//打开弹框
const openDialog = async (type = 'add', rowData = {}) => {
  form.value={
  type: null,
  content: null,
  }
  dialogVisible.value = true;
};
// 关闭弹框
const handleClose = (done) => {
  done()
}

const submit = _.debounce(() => {
  save()
}, 300)

const save=  ()=> {
  formRef.value.validate(async(valid) => {
    if (valid) {
      // 这里可以emit事件或处理保存逻辑
      //暂存成功后再保存
      //处理analysisTarget
      let analysisTargetData = []
      props.dictsData?.analysisTarget.forEach(item => {
        analysisTargetData.push({
            targetCode : item.targetCode,
            targetName : item.targetName,
            //如果没有值则设置为空数组
            items:allData.value[item.targetCode]?.map(item2 => {
              return {
                key : item2,
                value : _.find(item.items,{key:item2}).value
              }
            })||[]
          })
      })
      if(props.openType==='copy' ||props.openType==='add'){
        allData.value.chooseTempData = chooseTempData.value
      }
      await gzgl_zcgz({
         ...allData.value,
        chooseTempData:chooseTempData.value,
        analysisTarget: analysisTargetData
      })
      emits('save',{...form.value});
      dialogVisible.value = false;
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
