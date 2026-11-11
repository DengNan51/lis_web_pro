<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { alertConfigSave } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const thresholds = ref({});
const saving = ref(false);
const emit = defineEmits(["saved"]);

// 打开近效期预警阶梯配置。
const open = (config) => {
  thresholds.value = { ...config };
  visible.value = true;
};

// 提交完整规则，避免修改效期阶梯时覆盖其他预警开关。
const save = async () => {
  if (!Number.isInteger(thresholds.value.expiryLevel1Days) || !Number.isInteger(thresholds.value.expiryLevel2Days)) return ElMessage.warning("请填写整数天数");
  if (thresholds.value.expiryLevel1Days >= thresholds.value.expiryLevel2Days) return ElMessage.warning("一级预警天数必须小于二级预警天数");
  saving.value = true;
  try {
    const res = await alertConfigSave(thresholds.value);
    if (res.code != 200) return;
    ElMessage.success("保存成功");
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="配置近效期预警阶梯" width="600px" append-to-body destroy-on-close>
    <p class="expiry-description">设置效期提醒阈值，系统会按剩余天数自动触发对应级别的预警。</p>
    <div class="expiry-row"><span class="urgent">一级预警（紧急）</span><span>剩余 <el-input-number v-model="thresholds.expiryLevel1Days" :min="0" :precision="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <div class="expiry-row"><span class="warning">二级预警（提醒）</span><span>剩余 <el-input-number v-model="thresholds.expiryLevel2Days" :min="0" :precision="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">确定</el-button></template>
  </el-dialog>
</template>

<style scoped>
.expiry-description { margin: 0 0 24px; color: #909399; font-size: 13px; line-height: 1.8; }
.expiry-row { display: flex; align-items: center; justify-content: space-between; padding: 18px; background: #f8fafc; margin-bottom: 16px; }
.urgent { color: #f56c6c; }
.warning { color: #e6a23c; }
</style>
