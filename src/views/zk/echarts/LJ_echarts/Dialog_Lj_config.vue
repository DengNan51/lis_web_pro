<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-31 17:19:53
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-09 09:39:43
 * @FilePath: \lis_web\src\views\zk\echarts\LJ_echarts\Dialog_Lj_config.vue
 * @Description: 质控图配置弹框
-->
<template>
  <el-dialog
    v-model="visible"
    title="质控图配置"
    width="600px"
    :close-on-click-modal="false"
  >
    <div class="config-container">
      <!-- X轴显示方式 -->
      <div class="config-item">
        <label class="config-label">X轴显示方式</label>
        <el-radio-group v-model="formData.xAxisType">
          <el-radio label="batch">批次</el-radio>
          <el-radio label="date">日期</el-radio>
        </el-radio-group>
      </div>

      <!-- 质控点显示--质控日期 -->
      <div class="config-item">
        <label class="config-label">质控点显示--质控日期</label>
        <el-checkbox v-model="formData.showDate" />
      </div>

      <!-- 质控点显示--质控状态 -->
      <div class="config-item">
        <label class="config-label">质控点显示--质控状态</label>
        <el-checkbox v-model="formData.showStatus" />
      </div>

      <!-- 质控点显示--质控结果 -->
      <div class="config-item">
        <label class="config-label">质控点显示--质控结果</label>
        <el-checkbox v-model="formData.showResult" />
      </div>

      <!-- 质控点显示--操作者 -->
      <div class="config-item">
        <label class="config-label">质控点显示--操作者</label>
        <el-checkbox v-model="formData.showOperator" />
      </div>

      <!-- 质控点显示--质控竖线（从点到X轴的垂直连线） -->
      <div class="config-item">
        <label class="config-label">质控点显示--质控竖线</label>
        <el-checkbox v-model="formData.showVerticalLine" />
      </div>

      <!-- 显示质控实时分割线（深绿色竖线） -->
      <div class="config-item">
        <label class="config-label">显示质控实时分割线（深绿色竖线）</label>
        <el-checkbox v-model="formData.showSplitLine" />
      </div>

      <!-- 显示质控图 -->
      <div class="config-item">
        <label class="config-label">显示质控图</label>
        <el-checkbox v-model="formData.showLine" />
      </div>

      <!-- 显示质控点（控制叉叉点的显示） -->
      <div class="config-item">
        <label class="config-label">显示质控点</label>
        <el-checkbox v-model="formData.showPoints" />
      </div>

      <!-- 隐藏封顶线 -->
      <div class="config-item">
        <label class="config-label">隐藏封顶线</label>
        <el-checkbox v-model="formData.hiddenTopLine" />
      </div>

      <!-- 质控数据精度不够是否补0 -->
      <div class="config-item">
        <label class="config-label">质控数据精度不够是否补0</label>
        <el-checkbox v-model="formData.padZero" />
      </div>

      <!-- 警告线颜色 -->
      <div class="config-item">
        <label class="config-label">警告线颜色</label>
        <div class="color-picker-wrapper">
          <el-color-picker v-model="formData.warningColor" />
          <span class="color-text">{{ formData.warningColor }}</span>
        </div>
      </div>

      <!-- 失控线颜色 -->
      <div class="config-item">
        <label class="config-label">失控线颜色</label>
        <div class="color-picker-wrapper">
          <el-color-picker v-model="formData.outOfControlColor" />
          <span class="color-text">{{ formData.outOfControlColor }}</span>
        </div>
      </div>

      <!-- 质控竖线颜色 -->
      <div class="config-item">
        <label class="config-label">质控竖线颜色</label>
        <div class="color-picker-wrapper">
          <el-color-picker v-model="formData.verticalLineColor" />
          <span class="color-text">{{ formData.verticalLineColor }}</span>
        </div>
      </div>

      <!-- 实时分割线颜色 -->
      <div class="config-item">
        <label class="config-label">实时分割线颜色</label>
        <div class="color-picker-wrapper">
          <el-color-picker v-model="formData.splitLineColor" />
          <span class="color-text">{{ formData.splitLineColor }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'

const emits = defineEmits(['save'])

const visible = ref(false)

// 表单数据
const formData = reactive({
  xAxisType: 'date',           // X轴显示方式：batch-批次, date-日期
  showDate: false,             // 质控点显示--质控日期
  showStatus: false,           // 质控点显示--质控状态
  showResult: false,            // 质控点显示--质控结果（默认不勾选）
  showOperator: false,         // 质控点显示--操作者
  showVerticalLine: false,     // 质控点显示--质控竖线（从点到X轴的垂直连线，默认不勾选）
  showSplitLine: false,         // 显示质控实时分割线（深绿色竖线，默认不勾选）
  showLine: true,              // 显示质控图（折线，默认勾选）
  showPoints: true,            // 显示质控点（控制 excludedQcData 叉叉点的显示，默认勾选）
  hiddenTopLine: false,        // 隐藏封顶线（默认显示）
  padZero: false,              // 质控数据精度不够是否补0
  warningColor: '#FF9933',     // 警告线颜色
  outOfControlColor: '#E53935', // 失控线颜色
  verticalLineColor: '#CCCCCC', // 质控竖线颜色（浅灰色，默认值）
  splitLineColor: '#2E7D32'     // 实时分割线颜色（深绿色，默认值）
})

// 打开弹框
const open = (config = {}) => {
  // 如果传入了配置，则使用传入的配置
  if (config && Object.keys(config).length > 0) {
    Object.assign(formData, config)
  }
  visible.value = true
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}

// 保存配置
const handleSave = () => {
  emits('save', { ...formData })
  visible.value = false
}

// 暴露方法
defineExpose({
  open
})
</script>

<style scoped>
.config-container {
  padding: 20px 10px;
}

.config-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  min-height: 32px;
}

.config-label {
  flex: 0 0 240px;
  font-size: 14px;
  color: #333;
  padding: 5px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #f5f7fa;
  margin-right: 20px;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-text {
  font-size: 14px;
  color: #606266;
}

:deep(.el-radio-group) {
  display: flex;
  gap: 20px;
}

:deep(.el-checkbox) {
  margin-left: 0;
}
</style>
