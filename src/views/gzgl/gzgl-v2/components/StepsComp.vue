<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-30 17:26:53
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-09 16:47:20
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\StepsComp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="custom-steps">
    <template v-for="(item, index) in bzList" :key="index">
      <div
        class="step-item"
        v-if="!item.hiddenStep"
      >
        <el-button
          class="step-circle"
          :class="{ active: index === bzIndex, finished: index < bzIndex }"
          @click="change(item, index)"
          :disabled="item.disabled"
          circle
          type="default"
        >
          {{ item.stepNum }}
        </el-button>
        <div class="step-title">{{ item.name }}</div>
        <div
          v-if="index < bzList.length - 1"
          class="step-line"
          :class="{ finished: index < bzIndex }"
        ></div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  bzList: {
    type: Array,
    default: () => [],
  },
  // 是否可以触发按钮事件
  isBtn:{
    type:Boolean,
    default:true
  }
})
const emits = defineEmits(['nextStep','prevStep']);
const bzIndex = defineModel('bzIndex')
const change = (item,index) => {
  if(!props.isBtn)return
  bzIndex.value = index
  console.log(bzIndex.value,index);
}
</script>

<style scoped lang="scss">
.custom-steps {
  width: 100%;
  padding: 12px 0 12px 0 !important;
  display: flex;
  justify-content: center;
  align-items: center;
  .step-item {
    display: flex;
    align-items: center;
    position: relative;
    .step-circle {
      width: 36px !important;
      height: 36px !important;
      min-width: 36px !important;
      min-height: 36px !important;
      border-radius: 50% !important;
      background: #e0e3ea !important;
      color: #999 !important;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
      padding: 0 !important;
      &.active {
        background: #3562EC !important;
        color: #fff !important;
      }
      &.finished {
        background: #2966e2 !important;
        color: #fff !important;
        opacity: 0.7;
      }
      &:disabled,
      &.is-disabled {
        background: #C7C9CC !important;
        color: #fff !important;
        cursor: not-allowed;
        border: none;
        opacity: 1;
      }
    }
    .step-title {
      margin-left:8px;
      color: #333;
      font-size: 14px;
      white-space: nowrap;
    }
    .step-line {
      width: 100px;
      height: 2px;
      background: #D9D9D9;
      margin-left: 8px;
      margin-right: 8px;
      &.finished {
        background: #3562EC;
      }
    }
  }
}
</style>
