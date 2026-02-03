<template>
  <teleport to="body">
    <!-- 虚拟触发点（不可见的小点） -->
    <span ref="virtualTrigger" :style="triggerStyle" class="context-menu-trigger"></span>

    <!-- el-popover 右键菜单 -->
    <el-popover
      ref="popoverRef"
      :visible="visible"
      :virtual-ref="virtualTrigger"
      virtual-triggering
      trigger="click"
      placement="bottom-start"
      :width="120"
      :show-arrow="true"
      :offset="8"
      :hide-after="0"
      :teleported="true"
      popper-class="context-menu-popover"
      @update:visible="handleVisibleChange"
      style="overflow: hidden"
    >
      <el-scrollbar max-height="360px" class="context-menu-scrollbar">
        <div class="context-menu-content" style="overflow: hidden">
          <div v-for="item in menuItems" :key="item.key" class="context-menu-item" :class="{ 'is-disabled': item.disabled }" @click="handleMenuClick(item)">
            {{ item.label }}
          </div>
        </div>
      </el-scrollbar>
    </el-popover>
  </teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  x: {
    type: Number,
    default: 0
  },
  y: {
    type: Number,
    default: 0
  },
  menuItems: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:visible", "select"]);

const virtualTrigger = ref(null);
const popoverRef = ref(null);

// 虚拟触发点的位置样式
const triggerStyle = computed(() => ({
  position: "fixed",
  left: `${props.x}px`,
  top: `${props.y}px`,
  width: "10px",
  height: "10px",
  opacity: 0,
  pointerEvents: "none",
  zIndex: -1
}));

// 菜单项点击
const handleMenuClick = (item) => {
  if (item.disabled) return;
  emit("select", item.key);
  emit("update:visible", false);
};

// popover 可见性变化
const handleVisibleChange = (val) => {
  emit("update:visible", val);
};

// 监听位置和可见性变化，更新 popover 位置
watch(
  () => [props.x, props.y, props.visible],
  () => {
    if (props.visible) {
      nextTick(() => {
        // 更新 popover 位置
        popoverRef.value?.popperRef?.popperInstanceRef?.update?.();
      });
    }
  },
  { immediate: true }
);
</script>

<style lang="scss">
.context-menu-trigger {
  position: fixed;
  pointer-events: none;
  z-index: -1;
}

// 自定义 popover 样式
.context-menu-popover {
  padding: 0 !important;
  min-width: 120px !important;

  // 确保箭头显示
  .el-popper__arrow {
    // display: block !important;
    display: none !important;
  }

  // 箭头样式
  &[data-popper-placement^="bottom"] .el-popper__arrow::before {
    // border-bottom-color: var(--el-border-color-light);
    display: none !important;
  }

  // 滚动条容器
  .context-menu-scrollbar {
    .context-menu-content {
      padding: 4px 0;

      .context-menu-item {
        padding: 0 16px;
        height: 34px;
        line-height: 34px;
        font-size: 14px;
        color: var(--el-text-color-regular);
        cursor: pointer;
        transition: all 0.2s;
        user-select: none;
        white-space: nowrap;

        &:hover:not(.is-disabled) {
          background-color: var(--el-fill-color-light);
          color: var(--el-color-primary);
        }

        &.is-disabled {
          color: var(--el-text-color-disabled);
          cursor: not-allowed;
        }
      }
    }
  }
}
:deep(.el-popper__arrow) {
  display: none !important;
}
</style>
