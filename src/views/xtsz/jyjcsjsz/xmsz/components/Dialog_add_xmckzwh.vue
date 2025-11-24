<template>
  <el-dialog v-model="visible" width="1000px" :close-on-click-modal="false" :destroy-on-close="true" title="新增/编辑项目参考值">
    <div class="max-h-[70vh] overflow-auto pr-1">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <!-- 年龄段 -->
        <template #ageRange>
          <div class="flex items-center gap-2">
            <el-input v-model.number="form.ageLow" placeholder="" style="width: 80px" />
            <el-select v-model="form.ageLowUnit" style="width: 80px">
              <el-option label="年" value="y" />
              <el-option label="月" value="m" />
              <el-option label="日" value="d" />
            </el-select>
            <span>—</span>
            <el-input v-model.number="form.ageHigh" placeholder="" style="width: 80px" />
            <el-select v-model="form.ageHighUnit" style="width: 80px">
              <el-option label="年" value="y" />
              <el-option label="月" value="m" />
              <el-option label="日" value="d" />
            </el-select>
          </div>
        </template>

        <!-- 参考值范围 -->
        <template #refRange>
          <div class="flex items-center gap-2">
            <!-- <el-tag type="info" effect="plain" color="#B7E3FF" style="border-color:#B7E3FF">L</el-tag> -->
             <el-input v-model.number="form.refLow" placeholder="" style="width: 60px;" class="inputBg1"/>
            <el-select v-model="form.refLowOp" style="width: 70px">
              <el-option label="<" value="lt" />
              <el-option label="≤" value="le" />
            </el-select>
            <el-input v-model.number="form.refMid" placeholder="" style="width: 80px" />
            <el-select v-model="form.refHighOp" style="width: 70px">
              <el-option label="<" value="lt" />
              <el-option label="≤" value="le" />
            </el-select>
            <el-input v-model.number="form.refHigh" placeholder="" style="width: 60px;" class="inputBg2" />
            <!-- <el-tag type="danger" effect="plain" color="#FFCDD2" style="border-color:#FFCDD2">H</el-tag> -->
          </div>
        </template>

        <!-- 危急值范围 -->
        <template #criticalRange>
          <div class="flex items-center gap-2">
            <!-- <el-tag type="info" effect="plain" color="#B3B7FF" style="border-color:#B3B7FF">LL</el-tag> -->
             <el-input v-model.number="form.criticalLow" placeholder="" style="width: 60px;" class="inputBg3"/>
            <el-select v-model="form.criticalLowOp" style="width: 70px">
              <el-option label="<" value="lt" />
              <el-option label="≤" value="le" />
            </el-select>
            <el-input v-model.number="form.criticalMid" placeholder="" style="width: 80px" />
            <el-select v-model="form.criticalHighOp" style="width: 70px">
              <el-option label="<" value="lt" />
              <el-option label="≤" value="le" />
            </el-select>
            <el-input v-model.number="form.criticalHigh" placeholder="" style="width: 60px;"  class="inputBg4"/>
            <!-- <el-tag type="danger" effect="plain" color="#FF6B6B" style="border-color:#FF6B6B">HH</el-tag> -->
          </div>
        </template>
      </CustomForm>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'

const props = defineProps({
  groupOptions: { type: Array, default: () => [] },
  instrumentOptions: { type: Array, default: () => [] },
  sampleTypeOptions: { type: Array, default: () => [] },
})
const emits = defineEmits(['success'])

const visible = ref(false)
const formRef = ref()

const emptyForm = {
  group: '',
  instrument: '',
  dept: '',
  gender: '男',
  ageLow: null,
  ageLowUnit: 'y',
  ageHigh: null,
  ageHighUnit: 'y',
  sampleType: '',
  qualitativeRef: '',
  refLowOp: 'lt',
  refHighOp: 'lt',
  refMid: null,
  criticalLowOp: 'lt',
  criticalHighOp: 'lt',
  criticalMid: null,
}
const form = reactive({ ...emptyForm })

const genderOptions = [ { label: '男', value: '男' }, { label: '女', value: '女' } ]
const deptOptions = [ { label: '外科', value: '外科' }, { label: '内科', value: '内科' } ]
const qualitativeOptions = [ { label: '默认空', value: '' }, { label: '阳性', value: '阳性' }, { label: '阴性', value: '阴性' } ]

const formConfig = computed(() => [
  { type: 'select', label: '小组', span: 12, prop: 'group', options: props.groupOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'select', label: '科室', span: 12, prop: 'dept', options: deptOptions },
  { type: 'select', label: '仪器', span: 12, prop: 'instrument', options: props.instrumentOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'slot', label: '年龄', span: 12, prop: 'ageRange' },
  { type: 'select', label: '性别', span: 12, prop: 'gender', options: genderOptions },
  { type: 'select', label: '样本类型', span: 12, prop: 'sampleType', options: props.sampleTypeOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'slot', label: '项目参考值', span: 12, prop: 'refRange' },
  { type: 'select', label: '定性参考值', span: 12, prop: 'qualitativeRef', options: qualitativeOptions },
  { type: 'slot', label: '危急值', span: 12, prop: 'criticalRange' },
])

const open = (payload = {}) => {
  Object.assign(form, emptyForm, payload)
  visible.value = true
}

const handleSave = async () => {
  await formRef.value?.validate?.()
  // TODO: 调用保存接口
  ElMessage.success('保存成功（Mock）')
  visible.value = false
  emits('success')
}

defineExpose({ open })
</script>

<style scoped lang="scss">

:deep(.inputBg1 .el-input__wrapper) {
  background-color: #FF6B6B !important;
  box-shadow: 0 0 0 1px #FF6B6B inset;
}
:deep(.inputBg2 .el-input__wrapper) {
  background-color: #FFCDD2 !important;
  box-shadow: 0 0 0 1px #FFCDD2 inset;
}
:deep(.inputBg3 .el-input__wrapper) {
  background-color: #B3B7FF !important;
  box-shadow: 0 0 0 1px #B3B7FF inset;
}
:deep(.inputBg4 .el-input__wrapper) {
  background-color: #B7E3FF !important;
  box-shadow: 0 0 0 1px #B7E3FF inset;
}


</style>

