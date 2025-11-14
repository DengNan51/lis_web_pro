<template>
  <div>
    <TitleShaw title="分析对象" class="mb-[12px]" />
    <!-- 医疗类别 -->
    <div class="group-box">
      <div class="group-title">
        医疗类别
        <el-checkbox v-model="allChecked.medType" :indeterminate="isIndeterminate.medType"
          @change="handleAllCheck('medType')">全选</el-checkbox>
      </div>
      <el-checkbox-group v-model="allData.medTypeCode" @change="handleGroupChange('medTypeCode')">
        <el-checkbox v-for="(item,index) in dictsData.medType" :key="item.index" :value="item.key">
          {{ item.value }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <!-- 机构等级 -->
    <div class="group-box">
      <div class="group-title">
        机构等级
        <el-checkbox v-model="allChecked.medinsLv" :indeterminate="isIndeterminate.medinsLv"
          @change="handleAllCheck('medinsLv')">全选</el-checkbox>
      </div>
      <el-checkbox-group v-model="allData.medinsLvCode" @change="handleGroupChange('medinsLvCode')">
        <el-checkbox v-for="(item,index) in dictsData.medinsLv" :key="item.index" :value="item.key">
          {{ item.value }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <!-- 险种 -->
    <div class="group-box">
      <div class="group-title">
        险种
        <el-checkbox v-model="allChecked.insutype" :indeterminate="isIndeterminate.insutype"
          @change="handleAllCheck('insutype')">全选</el-checkbox>
      </div>
      <el-checkbox-group v-model="allData.insutypeCode" @change="handleGroupChange('insutypeCode')">
         <el-checkbox v-for="(item,index) in dictsData.insutype" :key="item.index" :value="item.key">
          {{ item.value }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <!-- 分析维度 -->
    <TitleShaw title="分析维度" class="mb-[12px]">
      <template #leftSlot>
        <span class="text-[red]">*</span>
      </template>
    </TitleShaw>

    <div class="group-box">
      <div class="group-title">
        <el-radio-group v-model="allData.diagnosisTypeCode">
          <!-- <el-radio :value="'单次就诊'">单次就诊</el-radio>
          <el-radio :value="'单日'">单日</el-radio> -->
          <el-radio v-for="(item,index) in dictsData.diagnosisType" :key="index" :value="item.key">{{ item.value }}</el-radio>
        </el-radio-group>
      </div>
      <div class="" v-if="allData.diagnosisTypeCode === '2'">
        <div>
          <span>日期选择：</span>
          <el-checkbox v-model="allData.diagnosisDate" label="医嘱开始日期\费用发生日期" true-value="1" false-value="0" />
        </div>
        <div class="flex items-center">
          <span>就诊维度：</span>
          <el-checkbox-group v-model="allData.diagnosisDimensionCode">
            <el-checkbox v-for="(item,index) in dictsData.diagnosisDimension" :key="index" :value="item.key">
              {{ item.value }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import TitleShaw from './TitleShaw.vue';
import { reactive, ref, watch } from 'vue'
const allData = defineModel('allData')
const emits = defineEmits(['nextStep','prevStep']);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {}
    },
  }
});

const allChecked = reactive({
  medType: false,//医疗类别
  medinsLv: false,//机构等级
  insutype: false,//险种
})

const isIndeterminate = reactive({
  medType: false,//医疗类别
  medinsLv: false,//机构等级
  insutype: false,//险种
})

// 全选逻辑
const handleAllCheck = (type) => {
  if (allChecked[type]) {
    if (type === 'medType') allData.value.medTypeCode = props.dictsData?.medType.map(i => i.key)
    if (type === 'medinsLv') allData.value.medinsLvCode = props.dictsData?.medinsLv.map(i => i.key)
    if (type === 'insutype') allData.value.insutypeCode = props.dictsData?.insutype.map(i => i.key)
  } else {
    allData.value[type+'Code'] = []
  }
  isIndeterminate[type] = false
  console.log(allData.value[type])
}

// 监听分组变化，自动勾选/取消全选
watch(() => allData.value?.medTypeCode || [], val => {
  const checkedCount = val.length
  allChecked.medType = checkedCount === props.dictsData?.medType.length
  isIndeterminate.medType = checkedCount > 0 && checkedCount < props.dictsData?.medType.length
},{
    immediate: true,//初始化时执行
  }
)

watch(() => allData.value?.medinsLvCode || [], val => {
  const checkedCount = val.length
  allChecked.medinsLv = checkedCount === props.dictsData?.medinsLv.length
  isIndeterminate.medinsLv = checkedCount > 0 && checkedCount < props.dictsData?.medinsLv.length
},{
    immediate: true,//初始化时执行
  })

watch(() => allData.value?.insutypeCode || [], val => {
  const checkedCount = val.length
  allChecked.insutype = checkedCount === props.dictsData?.insutype.length
  isIndeterminate.insutype = checkedCount > 0 && checkedCount < props.dictsData?.insutype.length
},{
    immediate: true,//初始化时执行
  })

// 分组change事件（可选，主要用于手动触发全选状态刷新）
const handleGroupChange = (type) => {
  const checkedCount = allData.value[type].length
  const totalCount = type === 'medTypeCode' ? props.dictsData?.medType.length :
    type === 'medinsLvCode' ? props.dictsData?.medinsLv.length :
      props.dictsData?.insutype.length

  allChecked[type] = checkedCount === totalCount
  isIndeterminate[type] = checkedCount > 0 && checkedCount < totalCount
}
const save = () => {
  emits('nextStep')
}
defineExpose({
  save,
})
</script>

<style scoped lang="scss">
.section-title {
  font-weight: bold;
  font-size: 16px;
  margin: 20px 0 10px 0;
  color: #222;
  background: #f7f9fc;
  padding: 4px 12px;
  border-radius: 4px;
}

.group-box {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px 16px 0 16px;
  margin-bottom: 18px;
}

.group-title {
  font-weight: 600;
  margin-bottom: 12px;
  display: inline-block;
  background: #F7F8FA;
  padding: 5px 8px;
  border-radius: 8px;
  font-size: 14px;

  .el-checkbox {
    margin-left: 20px;
  }
}

.el-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
  margin-bottom: 8px;
}

.mt-24 {
  margin-top: 24px;
}
</style>