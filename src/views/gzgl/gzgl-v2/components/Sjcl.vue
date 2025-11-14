<template>
  <div>
    <TitleShaw title="分析对象" class="mb-[12px]" />
    <!-- 医疗类别 -->
    <div class="group-box" v-for="target in dictsData.analysisTarget" :key="target.targetCode">
      <div class="group-title">
        {{ target.targetName }}
        <el-checkbox 
          v-model="allChecked[target.targetCode]" 
          :indeterminate="isIndeterminate[target.targetCode]"
          @change="(val) => handleAllCheck(target.targetCode)"
        >全选</el-checkbox>
      </div>
      <el-checkbox-group 
        v-model="allData[`${target.targetCode}`]" 
        @change="(val) => handleGroupChange(`${target.targetCode}`)"
      >
        <el-checkbox 
          v-for="item in target.items" 
          :key="item.key" 
          :value="item.key"
        >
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

    <div v-for="(i, index) in dictsData.analysisDimensions" :key="index" class="group-box">
      <div class="group-title">
        <el-radio-group v-model="allData.analysisDimensions.diagnosisTypeCode" @change="() => {
          allData.analysisDimensions.diagnosisTypeValue = i.diagnosisTypeValue;

          allData.analysisDimensions.dateSelection = i.dateSelection;
          allData.analysisDimensions.visitDimension = i.visitDimension;
          allData.analysisDimensions.detailDimension = i.detailDimension;
        }">
          <el-radio :value="i.diagnosisTypeCode">{{ i.diagnosisTypeValue }}</el-radio>
        </el-radio-group>
      </div>

      <div v-if="i.dateSelection?.length > 0" class="flex items-center">
        <span>日期选择：</span>
        <el-checkbox-group v-model="allData.analysisDimensions.dateSelection" :disabled="allData.analysisDimensions.diagnosisTypeCode != i.diagnosisTypeCode">
          <el-checkbox v-for="item in i.dateSelection" :key="item" :value="item">
            {{ item.value }}
          </el-checkbox>
        </el-checkbox-group>
      </div>

      <div v-if="i.visitDimension?.length > 0" class="flex items-center">
        <span>就诊维度：</span>
        <el-checkbox-group v-model="allData.analysisDimensions.visitDimension" :disabled="allData.analysisDimensions.diagnosisTypeCode != i.diagnosisTypeCode">
          <el-checkbox v-for="item in i.visitDimension" :key="item.key" :value="item">
            {{ item.value }}
          </el-checkbox>
        </el-checkbox-group>
      </div>

      <div v-if="i.detailDimension?.length > 0" class="flex items-center">
        <span>明细维度：</span>
        <el-checkbox-group v-model="allData.analysisDimensions.detailDimension" :disabled="allData.analysisDimensions.diagnosisTypeCode != i.diagnosisTypeCode">
          <el-checkbox v-for="(item, index) in i.detailDimension" :key="item.key" :value="item">
            {{ item.value }}
          </el-checkbox>
        </el-checkbox-group>
      </div>
    </div>

    <!--<div class="group-box">-->
    <!--  <div class="group-title">-->
    <!--    <el-radio-group v-model="allData.diagnosisTypeCode">-->
    <!--      &lt;!&ndash; <el-radio :value="'单次就诊'">单次就诊</el-radio>-->
    <!--      <el-radio :value="'单日'">单日</el-radio> &ndash;&gt;-->
    <!--      <el-radio v-for="(item,index) in dictsData.diagnosisType" :key="index" :value="item.key">{{ item.value }}</el-radio>-->
    <!--    </el-radio-group>-->
    <!--  </div>-->
    <!--  <div class="" v-if="allData.diagnosisTypeCode === '2'">-->
    <!--    <div>-->
    <!--      <span>日期选择：</span>-->
    <!--      <el-checkbox v-model="allData.diagnosisDate" label="医嘱开始日期\费用发生日期" true-value="1" false-value="0" />-->
    <!--    </div>-->
    <!--    <div class="flex items-center">-->
    <!--      <span>就诊维度：</span>-->
    <!--      <el-checkbox-group v-model="allData.diagnosisDimensionCode">-->
    <!--        <el-checkbox v-for="(item,index) in dictsData.diagnosisDimension" :key="index" :value="item.key">-->
    <!--          {{ item.value }}-->
    <!--        </el-checkbox>-->
    <!--      </el-checkbox-group>-->
    <!--    </div>-->
    <!--  </div>-->
    <!--</div>-->
  </div>
</template>

<script setup>
import TitleShaw from './TitleShaw.vue';
import { computed, reactive, ref, watch } from "vue";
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

// 动态生成全选状态对象
const allChecked = reactive({})
const isIndeterminate = reactive({})

// 监听 analysisTarget 变化，初始化全选状态
watch(() => props.dictsData.analysisTarget, (targets) => {
  if (targets) {
    targets.forEach(target => {
      const key = target.targetCode
      allChecked[key] = false
      isIndeterminate[key] = false
    })
  }
}, { immediate: true })

// 全选逻辑
const handleAllCheck = (type) => {
  const target = props.dictsData.analysisTarget.find(t => t.targetCode === type)
  if (!target) return

  if (allChecked[type]) {
    allData.value[`${type}`] = target.items.map(i => i.key)
  } else {
    allData.value[`${type}`] = []
  }
  isIndeterminate[type] = false
}

// 监听分组变化，自动勾选/取消全选
watch(() => props.dictsData.analysisTarget, (targets) => {
  if (!targets) return
  
  targets.forEach(target => {
    const type = target.targetCode
    watch(() => allData.value?.[`${type}`] || [], val => {
      const checkedCount = val.length
      allChecked[type] = checkedCount === target.items.length
      isIndeterminate[type] = checkedCount > 0 && checkedCount < target.items.length
    }, { immediate: true })
  })
}, { immediate: true })

// 分组change事件
const handleGroupChange = (type) => {
  const baseType = type.replace('Code', '')
  const target = props.dictsData.analysisTarget.find(t => t.targetCode === baseType)
  if (!target) return

  const checkedCount = allData.value[type].length
  allChecked[baseType] = checkedCount === target.items.length
  isIndeterminate[baseType] = checkedCount > 0 && checkedCount < target.items.length
}

const save = () => {
  emits('nextStep')
}

const diagnosisDateCodeComputed = computed({
  get() {
    return allData.value.diagnosisDateCode?.map(item => allData.value.diagnosisTypeCode + '-' + item)
  },
  set(value) {
    allData.value.diagnosisDateCode = value?.map(item => item.split('-')[1]);
  }
})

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