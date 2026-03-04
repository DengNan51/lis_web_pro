<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-03-04 10:41:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-04 11:17:37
 * @FilePath: \lis_web\src\views\ybjy\components\leftDialog\Dialog_sz_wswshtxsz.vue
 * @Description: 微生物审核提醒设置弹框
-->

<template>
  <el-dialog v-model="visible" title="微生物审核提醒设置" width="520px" :before-close="handleClose">
    <div class="p-4">
      <div class="checkbox-list">
        <el-checkbox v-model="formData.micrPositive" :true-label="1" :false-label="0">微生物检验过程阳性</el-checkbox>
        <el-checkbox v-model="formData.micrAntibioticDrugFlag" :true-label="1" :false-label="0">抗生素药敏=耐药</el-checkbox>
        <el-checkbox v-model="formData.micrAntibioticPositiveFlag" :true-label="1" :false-label="0">抗生素药敏=阳性</el-checkbox>
        <el-checkbox v-model="formData.micrAntibioticDifFlag" :true-label="1" :false-label="0">药敏历史比对差异大</el-checkbox>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">保存为小组设置</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { ybjy_left_microBioCheckSettingQuery, ybjy_left_microBioCheckSettingSave } from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  groupId: {
    type: [Number, String],
    default: null
  }
});

const emit = defineEmits(["success"]);

const visible = ref(false);
const loading = ref(false);

const formData = reactive({
  id: null,
  micrPositive: 0,
  micrAntibioticDrugFlag: 0,
  micrAntibioticPositiveFlag: 0,
  micrAntibioticDifFlag: 0,
  testGroupId: null
});

/**
 * 打开弹窗
 */
const open = async () => {
  if (!props.groupId) {
    ElMessage.error("检验组ID不能为空");
    return;
  }
  visible.value = true;
  await loadSettings();
};

/**
 * 加载设置
 */
const loadSettings = async () => {
  try {
    const res = await ybjy_left_microBioCheckSettingQuery({ groupId: props.groupId });

    if (res?.code === 0 || res?.code === 200) {
      const data = res.data || {};
      formData.id = data.id || null;
      formData.micrPositive = data.micrPositive || 0;
      formData.micrAntibioticDrugFlag = data.micrAntibioticDrugFlag || 0;
      formData.micrAntibioticPositiveFlag = data.micrAntibioticPositiveFlag || 0;
      formData.micrAntibioticDifFlag = data.micrAntibioticDifFlag || 0;
      formData.testGroupId = data.testGroupId || props.groupId;
    } else {
      ElMessage.error(res?.message || "加载失败");
    }
  } catch (error) {
    console.error("加载微生物审核提醒设置失败:", error);
    ElMessage.error(error?.message || "加载失败");
  }
};

/**
 * 确认保存
 */
const handleConfirm = async () => {
  loading.value = true;
  try {
    const params = {
      ...formData
    };

    const res = await ybjy_left_microBioCheckSettingSave(params);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      visible.value = false;
      emit("success");
    } else {
    }
  } catch (error) {
    console.error("保存微生物审核提醒设置失败:", error);
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  // 重置表单
  formData.id = null;
  formData.micrPositive = 0;
  formData.micrAntibioticDrugFlag = 0;
  formData.micrAntibioticPositiveFlag = 0;
  formData.micrAntibioticDifFlag = 0;
  formData.testGroupId = null;
};

defineExpose({
  open
});
</script>

<style lang="scss" scoped>
.checkbox-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
