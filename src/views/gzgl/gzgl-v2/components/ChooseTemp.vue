<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-08-15 10:09:54
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->


<template>
  <div>
    <TitleShaw title="选择模板" />
    <div>
      <el-form :model="chooseTempData" :inline="true" :rules="rules" ref="formRef">
        <el-form-item label="规则分类" prop="ruleType">
          <el-select clearable v-model="chooseTempData.categoryCode" placeholder="请选择" class="w-[180px]"  @change="getTempOptions">
            <el-option :label="item.value" :value="item.key" v-for="(item,index) in dictsData.category" :key="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="规则模板" prop="ruleId">
          <el-select clearable v-model="chooseTempData.ruleId" placeholder="请选择" class="w-[180px]" filterable @change="cahngeTemplate">
            <el-option :label="item.ruleName" :value="item.ruleId" v-for="(item,index) in tempOptions" :key="index">
               {{ item.ruleName }}<span class="ml-[10px]">{{ item.version }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="复制模板知识" prop="copyNotice">
          <!-- 如果选择的规则模板是内置规则  则disabled  根据chooseTempItemObj，对接时候改 -->
          <el-radio-group v-model="chooseTempData.copyNotice" :disabled="false">
            <el-radio value="1">是</el-radio>
            <el-radio value="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import TitleShaw from './TitleShaw.vue';
import { ref,computed,onMounted } from 'vue';
import { gzgl_getTableList,gzgl_getDetails} from '@/api/gzgl/gzgl.js';
const allData = defineModel('allData')
const chooseTempData = defineModel('chooseTempData')
const emits = defineEmits(['nextStep','prevStep']);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {}
    },
  },
  openType:{
    type: String,
    default: ''
  }
});
const formRef = ref(null);
const rules = {
  ruleId: [
    { required: true, message: '请选择规则模板', trigger: 'change' },
  ],
}
const tempOptions = ref([])
const getTempOptions =async (val='') => {
  chooseTempData.value.ruleId=''
  //  获取模板
  let res = await gzgl_getTableList({category:val,pageSize:9999,currentPage:1,status:'3'})
  tempOptions.value=res.data.records
}
// 改变模板获取详情
const cahngeTemplate =async (val) => {
  let res =await gzgl_getDetails(val);
  res.data.analysisTarget =res.data?.analysisTarget ||[];
    res.data?.analysisTarget.forEach(item => {
      res.data[item.targetCode] = item.items.map(i => i.key)
    })
  allData.value=res.data
}

// 选择的规则模板item
const chooseTempItemObj=computed(()=>{
   let obj = tempOptions.value.find(item=>item.value==chooseTempData.ruleId)
   return obj||{}
})
const save = () => {
  //校验必填
  formRef.value.validate((valid) => {
    if (valid) {
      emits('nextStep', chooseTempItemObj.value);
    } else {
      return false;
    }
  })

};
onMounted(()=>{
  getTempOptions(props.openType=='add'?'':chooseTempData.categoryCode)
})
defineExpose({
  save,
})
</script>
<style scoped lang="scss">
.el-form {
  padding: 20px;
}
</style>
