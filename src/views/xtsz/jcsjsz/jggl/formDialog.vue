<template>
  <!-- 机构表单弹框：内部包含表单、校验与保存逻辑 -->
  <el-dialog v-model="visible" :title="title" width="600px" align-center top="10vh" @close="onClose">
    <el-form ref="formRef" :model="localForm" label-width="auto" :rules="rules" class="h-[65vh] overflow-y-auto">
      <div class="!w-full flex flex-wrap justify-start gap-[0px]">
        <div class="w-[95%]">
          <el-form-item label="机构编码" prop="nickName">
            <el-input v-model="localForm.nickName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="组织机构代码" prop="userName">
            <el-input v-model="localForm.userName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="国家医保编码" prop="userName">
            <el-input v-model="localForm.userName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构名称" prop="userName">
            <el-input v-model="localForm.userName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构类别" prop="roleIdList">
            <el-select v-model="localForm.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
              <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构等级" prop="roleIdList">
            <el-select v-model="localForm.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
              <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构负责人" prop="userName">
            <el-input v-model="localForm.userName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="联系电话" prop="phonenumber">
            <el-input v-model="localForm.phonenumber" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="区域检验机构类别" prop="phonenumber">
            <el-checkbox-group v-model="localForm.type">
              <el-checkbox label="送出机构" value="1" />
              <el-checkbox label="接收机构" value="2" />
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div class="w-[95%] xzhq">
          <el-form-item label="行政区划" prop="userName" class="flex flex-nowrap">
            <el-select v-model="localForm.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
              <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
            </el-select>
            <el-select v-model="localForm.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
              <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
            </el-select>
            <el-select v-model="localForm.roleIdList" placeholder="请输入" clearable multiple collapse-tags>
              <el-option v-for="item in roleList" :key="item.roleId" :label="item.roleName" :value="item.roleId" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="详细地址" prop="userName">
            <el-input v-model="localForm.userName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="是否启用" prop="status">
            <el-switch v-model="localForm.status" active-value="1" inactive-value="0" />
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="onCancel">取消</el-button>
        <el-button type="primary" @click="onConfirm">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// 说明：将机构新增/编辑弹框抽成独立组件，内部完成表单校验与保存，外部仅负责打开与传参
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { webSysUserSaveOrUpdate } from '@/api/server/xtsz/yhgl.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false }, // 弹窗显隐 v-model
  title: { type: String, default: '' },
  rules: { type: Object, default: () => ({}) },
  formData: { type: Object, default: () => ({}) },
  roleList: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const visible = ref(props.modelValue)
watch(() => props.modelValue, v => { visible.value = v })
watch(visible, v => emit('update:modelValue', v))

// 本地可编辑副本，避免直接改 props
const localForm = reactive({ ...props.formData })
watch(() => props.formData, (v) => {
  Object.assign(localForm, v || {})
})

const formRef = ref()

const onConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      // 直接提交本地表单数据
      await webSysUserSaveOrUpdate({ ...localForm })
      ElMessage.success('成功')
      emit('saved') // 通知父级刷新列表
      visible.value = false
    } catch (e) {
      console.error(e)
    }
  })
}
const onCancel = () => {
  visible.value = false
}
const onClose = () => {
  // 关闭时重置表单（仅重置校验状态）
  formRef.value?.clearValidate?.()
}
</script>

<style scoped lang="scss">
::v-deep .xzhq .el-form-item__content{ flex-wrap: nowrap; }
</style>
