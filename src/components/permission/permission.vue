<!-- src/components/Permission.vue -->
<template>
  <component
    :is="tag"
    v-if="showElement"
    :class="computedClass"
    :style="computedStyle"
    title="无权限操作"
    v-bind="$attrs"
  >
    <slot />
  </component>
</template>

<script setup>
import { computed, useAttrs } from 'vue'
import { useRoute } from 'vue-router';

const props = defineProps({
  // 需要的权限码，可以是字符串或数组
  value: {
    type: [String, Array],
    required: true
  },
  // 包裹的标签名
  tag: {
    type: String,
    default: 'div'
  },
  // 权限不足时的处理方式: 'hide'(隐藏) | 'disable'(禁用) | 'blur'(模糊) | 'custom'(自定义样式)
  mode: {
    type: String,
    default: 'hide',
    validator: (value) => ['hide', 'disable', 'blur', 'custom'].includes(value)
  },
  // 自定义禁用时的类名
  disabledClass: {
    type: String,
    default: 'permission-disabled'
  },
  // 自定义禁用时的样式
  disabledStyle: {
    type: Object,
    default: () => ({})
  },
  // 禁用时的提示文字
  disabledTitle: {
    type: String,
    default: '无权限操作'
  }
})

const attrs = useAttrs()
const route = useRoute();

// 检查是否有权限
const hasPermission = computed(() => {
  if (!(props.value && props.value.length > 0)) return true

  const requiredPermissions = Array.isArray(props.value) ? props.value : [props.value]
  return requiredPermissions.some(permission =>
    route.meta.permissions?.includes(permission)
  )
})

// 是否显示元素
const showElement = computed(() => {
  return hasPermission.value || props.mode !== 'hide'
})

// 计算类名
const computedClass = computed(() => {
  if (!hasPermission.value && props.mode !== 'hide') {
    return [attrs.class, props.disabledClass]
  }
  return attrs.class
})

// 计算样式
const computedStyle = computed(() => {
  if (!hasPermission.value && props.mode !== 'hide') {
    const baseStyle = props.mode === 'blur' ? { filter: 'blur(1px)' } : {}
    return { ...baseStyle, ...props.disabledStyle }
  }
  return attrs.style
})
</script>

<style lang="scss">
.permission-disabled {
  position: relative;
  cursor: not-allowed;
  opacity: 0.6;
  //pointer-events: none;
}

.permission-disabled::after {
  content: attr(data-title);
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  //background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
}
</style>