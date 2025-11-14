<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-08-15 10:12:15
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->


<template>
  <div>
    <TableYp ref="tableYpRef" :allData="allData" :ruleId="allData.ruleId" class="mb-[12px]" />
    <TablePd ref="tablePdRef" :allData="allData" :ruleId="allData.ruleId" class="mb-[12px]" />
    <DialogSave ref="dialogSaveRef" @save="saveZsgl" :dictsData="dictsData" v-model:allData="allData" v-model:chooseTempData="chooseTempData" :openType="openType" />
  </div>
</template>

<script setup>
import TitleShaw from './TitleShaw.vue';
import { ref, reactive, watch, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import TableYp from './TableYp.vue'
import TablePd from './TablePd.vue'
import DialogSave from './DialogSave.vue'
import {
  gzgl_save,//保存
} from '@/api/gzgl/gzgl'
//路由跳转
import { useRouter } from 'vue-router';
const router = useRouter();

const allData = defineModel('allData')
const chooseTempData = defineModel('chooseTempData')
const emits = defineEmits(['nextStep', 'prevStep','handleSave']);
const props = defineProps({
  openType: {
    type: String,
    default: '',//新增、复制、编辑
  },
  dictsData: {
    type: Object,
    default: () => {},
  },
});
const tableYpRef = ref(null)
const tablePdRef = ref(null)
const dialogSaveRef = ref(null)
const saveData= ref({
  type: '',
  content: '',
  ruleId: ''
})
const save = () => {
  //根据状态判断，如果是新增-、复制、就直接调保存接口；如果不是就打开弹框
  if(props.openType =='config' ){
    dialogSaveRef.value?.openDialog()
    return
  }else{
    saveZsgl({
        type: '5',
        content: '',
    })
  }
};
const saveZsgl = (params) => { 
  gzgl_save({
    ...params,
    ruleId: allData.value.ruleId
  }).then(res => { 
    emits('handleSave', 'zsgl')
    ElMessage({
      type: 'success',
      message: '保存成功',
    });
  })
};
const test = () => {
//跳转传参
  router.push({
    path: '/yqgl/csrw',
    query: {
     id: allData.value.ruleId,
    },
  });
}


const getStep4Data = () => {
  tableYpRef.value?.getList()
  tablePdRef.value?.getList()
}
onMounted(() => {
  getStep4Data()
})

defineExpose({
  save,
  test,
  getStep4Data
})
</script>
<style scoped lang="scss"></style>
