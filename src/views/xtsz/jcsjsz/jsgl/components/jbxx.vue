<template>
  <div class="jbxx">
    <div class="flex justify-between items-center mb-3">
      <div class="text-sm font-semibold leading-[22px]">新增/编辑角色信息</div>
      <el-button type="primary" @click="handleAddRole">保存</el-button>
    </div>
    <el-form class="" label-position="top" label-width="auto" :model="formData" ref="formRef">
      <div class="flex">
        <el-form-item class="w-[50%] mr-2.5" label="编码">
          <el-input v-model="formData.roleCode" placeholder="自动生成" disabled clearable />
        </el-form-item>
        <el-form-item label="角色名称" class="w-[50%]" required prop="roleName" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleName" placeholder="请输入" clearable />
        </el-form-item>
      </div>
      <el-form-item label="描述">
        <el-input v-model="formData.description" placeholder="请输入" type="textarea" clearable />
      </el-form-item>
      <el-form-item label="是否启用">
        <el-switch v-model="formData.status" active-value="1" inactive-value="0" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, nextTick,watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import rules from "@/utils/validatorRules.js";
import {
  addRow, //新增角色
  updateRole //修改角色
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
const props = defineProps({
  params: { type: Object, default: () => ({}) } // 基础数据参数
});
const emit = defineEmits(["refreshRoleList"]);
const formData = reactive({
  id:'',
  roleCode: "",
  roleName: "",
  description: "",
  status: "1"
});
const formRef = ref(null);
//保存
const handleAddRole = () => {
  console.log(formData.id,'formData.id');
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      if (formData.id) {
        console.log('编辑');
        //编辑
        updateRole({...formData}).then((res) => {
          if (res.code == "200") {
            ElMessage.success("编辑成功");
            emit("refreshRoleList"); // 通知父级刷新列表
          }
        });
      } else {
        console.log('新增');
        // 新增
        delete formData.id
        addRow({
          ...formData
        }).then((res) => {
          if (res.code == "200") {
            ElMessage.success("新增成功");
            emit("refreshRoleList"); // 通知父级刷新列表
          }
        });
      }
    } catch (e) {
      console.error(e);
    }
  });
};

// 监听 props.params.currentRow 的变化，自动同步到 formData
watch(() => props.params.currentRow, (newRow) => {
  if (newRow) {
    newRow.status = newRow.status + ''
    Object.assign(formData, newRow)
  } else {
    // 如果是空值，可以重置表单
    Object.keys(formData).forEach(key => {
      formData[key] = ''
    })
  }
}, { immediate: true, deep: true })
</script>