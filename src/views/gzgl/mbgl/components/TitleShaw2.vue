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
});

const emits = defineEmits(['add'])
</script>
<template>
  <div class="title-box w-full">
    <div
      class="title"
    >
      <slot name="leftSlot"></slot>
      {{ title }}
      <svg class="cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none" @click="emits('add')">
        <rect y="5.29395" width="12" height="1.41176" fill="#333333"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M6.70605 0L6.70605 12H5.29429L5.29429 0L6.70605 0Z" fill="#333333"/>
      </svg>
    </div>
  </div>
</template>
<style scoped lang="scss">
.title {
  color: var(--1, #333);
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 500;
  line-height: 22px; /* 157.143% */
  border-radius: 4px;
  background: #D7E0FB;
  display: flex;
  padding: 5px 8px;
  align-items: center;
  width: 100%;
  justify-content: space-between;
}
</style>
