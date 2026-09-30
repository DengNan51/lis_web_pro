<template>
  <Transition name="fade">
    <div class="float-notice" v-if="showFloatWin && floatData">
      <div class="float-header">
        <span>📋 新的输血申请</span>
        <el-icon class="float-close" @click="showFloatWin = false"><Close /></el-icon>
      </div>
      <div class="float-body">
        <div class="float-row"><strong>{{ floatData.name }}</strong> / {{ floatData.sex }} / {{ floatData.age }}岁</div>
        <div class="float-row">ABO血型：{{ floatData.abo }} &nbsp; RhD血型：{{ floatData.rhd }}</div>
        <div class="float-row">申请科室：{{ floatData.applyDept }}</div>
        <div class="float-row blood-name">血液名称：{{ floatData.bloodName }}</div>
        <div class="float-row">拟用血时间：{{ floatData.useTime }}</div>
        <div class="float-footer">
          <el-button link type="primary" @click="handleGoProcess">去处理 →</el-button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

// 暂时隐藏整个输血申请通知弹窗
const showFloatWin = ref(false)

const floatData = ref({
  name: '张明',
  sex: '男',
  age: 35,
  abo: 'A型',
  rhd: '阳性',
  applyDept: '急诊科',
  bloodName: '去白细胞悬浮红细胞4U',
  useTime: '2026-08-21 09:30:00'
})

// 关闭通知并提示处理结果
const handleGoProcess = () => {
  showFloatWin.value = false
  ElMessage.info('跳转到申请详情处理')
}

let floatTimer = null

// 启动通知自动关闭定时器
const startFloatTimer = () => {
  if (floatTimer) clearTimeout(floatTimer)
  floatTimer = setTimeout(() => {
    showFloatWin.value = false
  }, 8000)
}

onMounted(() => {
  startFloatTimer()
})

onBeforeUnmount(() => {
  if (floatTimer) clearTimeout(floatTimer)
})
</script>

<style scoped lang="scss">
$brand-primary: #3562EC;
$gray-3: #E7E7E7;
$gray-9: #333333;

.float-notice {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 370px;
  border: 1px solid $gray-3;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  z-index: 999;
  overflow: hidden;
  transition: all 0.3s ease;

  .float-header {
    padding: 10px 16px;
    background: linear-gradient(135deg, $brand-primary, #2a4ed4);
    color: #fff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
    font-size: 14px;

    .float-close {
      cursor: pointer;
      font-size: 18px;
      transition: transform 0.2s;
      &:hover {
        transform: rotate(90deg);
      }
    }
  }

  .float-body {
    padding: 14px 16px;
    line-height: 1.9;
    font-size: 14px;
    color: $gray-9;

    .float-row {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .blood-name {
      color: $brand-primary;
      font-weight: 500;
    }

    .float-footer {
      text-align: right;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid $gray-3;

      .el-button {
        font-size: 14px;
      }
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.95);
}

@media (max-width: 768px) {
  .float-notice {
    right: 12px;
    bottom: 12px;
    width: calc(100% - 24px);
  }
}
</style>
