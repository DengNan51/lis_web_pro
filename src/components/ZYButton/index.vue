<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 10:21:29
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-09 10:49:21
 * @FilePath: \lis_web\src\components\ZYButton\index.vue
 * @Description: 支持节流和防抖的按钮组件，防止重复点击
-->
<template>
  <el-button v-bind="$attrs" :size="size" @click="handleClick">
    {{ text }}
    <slot />
  </el-button>
</template>

<script setup>
import { computed } from "vue";
import { throttle, debounce } from "lodash";

const props = defineProps({
  text: {
    type: String,
    default: ""
  },
  mode: {
    type: String,
    default: "throttle", // 备注：'throttle'是节流，'debounce'是防抖
    validator: (value) => ["throttle", "debounce"].includes(value)
  },
  wait: {
    type: Number,
    default: 2000
  },
  size: {
    type: String,
    // default: window.screen.width < 1920 || window.screen.height < 1080 ? "small" : "default"
    default: "default"
  }
});

const emits = defineEmits(["click"]);

// 根据模式动态选择节流或防抖
const handleClick = computed(() => {
  const clickHandler = () => emits("click");
  
  if (props.mode === "debounce") {
    // 防抖：停止操作后延迟执行
    return debounce(clickHandler, props.wait);
  } else {
    // 节流：固定时间间隔内只执行一次（默认）
    return throttle(clickHandler, props.wait, { 
      leading: true, 
      trailing: false 
    });
  }
}).value;
</script>

<style lang="scss" scoped>
/* 样式通过 $attrs 传递给 el-button */
</style>
