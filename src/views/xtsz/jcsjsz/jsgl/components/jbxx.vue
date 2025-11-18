<template>
  <div class="jbxx">
    <div class="flex justify-end">
    <el-button type="primary" @click="handleAddRole">保存</el-button>
    </div>
    <div class="flex justify-start text-sm font-semibold leading-[22px] mb-3">
     新增/编辑角色信息
    </div>
    <el-form class="" label-position="top" label-width="auto" :model="formData" ref="formRef">
      <div class="flex">
        <el-form-item class="w-[50%] mr-2.5" label="编码" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-[50%]" label="所属机构" required prop="roleName" :rules="rules.notNull_Change_blur">
          <el-select v-model="formData.roleCode">
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
      </div>
      <el-form-item label="角色名称" required prop="roleName" :rules="rules.notNull_Change_blur">
        <el-input v-model="formData.roleName" placeholder="请输入" clearable />
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="formData.remark" placeholder="请输入" type="textarea" clearable />
      </el-form-item>
      <el-form-item label="是否启用">
        <el-switch v-model="formData.tstatus" active-value="1" inactive-value="0" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, nextTick } from "vue";
import rules from "@/utils/validatorRules.js";
const formData = reactive({
  roleCode: "",
  roleName: "",
  remark: "",
  tstatus: true
});
const handleAddRole = () => {
  console.log('保存');
}
</script>