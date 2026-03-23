<template>
  <div class="drag-list-wrapper" :class="wrapperClass">
    <!-- 数据加载状态 -->
    <div v-if="list.length === 0" class="text-center text-gray-400 p-4">
      <slot name="empty">加载中...</slot>
    </div>
    
    <!-- 使用 el-scrollbar 包裹列表 -->
    <el-scrollbar v-else :max-height="maxHeight">
      <div class="draggable-column-list">
        <div
          v-for="(item, index) in localList"
          :key="getItemKey(item, index)"
          :data-index="index"
          :draggable="!disabled"
          @dragstart="handleDragStart"
          @dragend="handleDragEnd"
          @dragover="handleDragOver"
          @dragenter="handleDragEnter"
          @dragleave="handleDragLeave"
          @drop="handleDrop"
          class="column-item"
          :class="{ 
            'drag-over': dragOverIndex === index, 
            'dragging': draggingIndex === index,
            'disabled': disabled
          }"
        >
          <!-- 列表项内容插槽 -->
          <slot :item="item" :index="index" />
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

// Props
const props = defineProps({
  // 列表数据
  list: {
    type: Array,
    default: () => []
  },
  // 唯一键字段名
  keyField: {
    type: String,
    default: 'id'
  },
  // 是否禁用拖拽
  disabled: {
    type: Boolean,
    default: false
  },
  // 自定义外层类名
  wrapperClass: {
    type: String,
    default: ''
  },
  // 滚动区域最大高度
  maxHeight: {
    type: [String, Number],
    default: '400px'
  },
  // 是否启用调试日志
  debug: {
    type: Boolean,
    default: false
  }
});

// Emits
const emit = defineEmits(['change']);

// 本地列表数据
const localList = ref([...props.list]);

// 拖拽状态
const draggingIndex = ref(-1);
const dragOverIndex = ref(-1);
let dragStartIndex = -1;

// 监听列表变化，同步本地数据
watch(() => props.list, (newList) => {
  localList.value = [...newList];
}, { deep: true });

// 获取项目的唯一key
const getItemKey = (item, index) => {
  return item[props.keyField] || item.prop || item.key || index;
};

// JavaScript拖拽排序事件处理
const handleDragStart = (event) => {
  if (props.disabled) return;
  
  const index = parseInt(event.target.closest(".column-item").dataset.index);
  dragStartIndex = index;
  draggingIndex.value = index;

  // 设置拖拽效果
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/html", "");

  // 添加拖拽样式
  event.target.style.opacity = "0.5";

  if (props.debug) {
    console.log("开始拖拽项目:", index, localList.value[index]);
  }
};

const handleDragEnd = (event) => {
  if (props.disabled) return;
  
  // 清理状态
  draggingIndex.value = -1;
  dragOverIndex.value = -1;
  event.target.style.opacity = "";

  if (props.debug) {
    console.log("拖拽结束");
  }
};

const handleDragOver = (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
};

const handleDragEnter = (event) => {
  event.preventDefault();
  const index = parseInt(event.target.closest(".column-item").dataset.index);
  if (index !== dragStartIndex) {
    dragOverIndex.value = index;
  }
};

const handleDragLeave = (event) => {
  // 只有当离开整个列项时才清除高亮
  const rect = event.target.closest(".column-item").getBoundingClientRect();
  const x = event.clientX;
  const y = event.clientY;

  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    dragOverIndex.value = -1;
  }
};

const handleDrop = (event) => {
  if (props.disabled) return;
  
  event.preventDefault();
  const dropIndex = parseInt(event.target.closest(".column-item").dataset.index);

  if (dragStartIndex === dropIndex) {
    dragOverIndex.value = -1;
    return;
  }

  if (props.debug) {
    console.log(`拖拽排序: ${dragStartIndex} → ${dropIndex}`);
  }

  // 重新排列数组
  const items = [...localList.value];
  const draggedItem = items.splice(dragStartIndex, 1)[0];
  items.splice(dropIndex, 0, draggedItem);

  // 更新本地数据
  localList.value = items;

  // 清理状态
  dragOverIndex.value = -1;
  dragStartIndex = -1;

  // 触发change事件，返回新的排序
  emit('change', items);
};
</script>

<style scoped lang="scss">
// 外层容器样式
.drag-list-wrapper {
  background: white;
  position: relative;
  
  // el-scrollbar 样式优化
  :deep(.el-scrollbar__wrap) {
    overflow-x: hidden; // 隐藏横向滚动条
  }
  
  :deep(.el-scrollbar__bar) {
    opacity: 0.6;
    transition: opacity 0.3s;
    
    &.is-horizontal {
      display: none; // 完全隐藏横向滚动条
    }
  }
  
  &:hover :deep(.el-scrollbar__bar) {
    opacity: 0.8;
  }
}

// JavaScript拖拽排序样式
.draggable-column-list {
  padding-right: 2px; // 为滚动条留出少量空间
  .column-item {
    margin-bottom: 2px;
    border-radius: 4px;
    transition: all 0.2s ease;
    cursor: move;
    user-select: none;

    &:hover:not(.disabled) {
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    &.dragging {
      opacity: 0.8;
      transform: rotate(2deg) scale(1.05);
      z-index: 1000;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    &.drag-over {
      background-color: rgba(59, 130, 246, 0.1);
      border: 2px dashed #3b82f6;
      transform: scale(1.02);
    }
    
    &.disabled {
      cursor: not-allowed;
      opacity: 0.6;
      
      &:hover {
        transform: none;
        box-shadow: none;
      }
    }
  }
}
</style>