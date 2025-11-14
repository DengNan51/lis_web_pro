<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-06-03 13:21:06
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  style: {
    type: Object,
    default: {
      width:'160px'
    }
  }
});
</script>
<template>
  <div class="title-box">
    <div
      class="title"
      :style="props.style"
    >
      <slot name="leftSlot"></slot>
      {{ title }}
    </div>
  </div>
</template>
<style scoped lang="scss">
.title {
  // width: 160px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  padding: 3px 8px;
  box-sizing: border-box;
  background: linear-gradient(to right, #e4ebff, #e4ebff00);
}
</style>
