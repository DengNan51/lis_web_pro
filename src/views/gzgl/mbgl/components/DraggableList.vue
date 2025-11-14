<template>
  <div class="draggable-list flex flex-col gap-[8px]">
    <div
      v-for="(item, index) in listData"
      :key="index"
      class="draggable-item border border-gray-200 rounded-md hover:border-blue-300 transition-all duration-200"
      :class="{
        'opacity-50 bg-blue-50 border-blue-400': dragIndex === index,
        'bg-yellow-50 border-yellow-300': dragOverIndex === index && dragIndex !== index
      }"
      draggable="true"
      @dragstart="handleDragStart(index)"
      @dragover.prevent="handleDragOver(index)"
      @drop="handleDrop(index)"
      @dragend="handleDragEnd"
    >
      <!-- 拖拽手柄 + 内容插槽 -->
      <div class="flex w-full items-center gap-2" style="cursor: move">
        <span class="cursor-move text-gray-400 hover:text-blue-500 select-none flex-shrink-0">
          <i class="el-icon-rank text-lg"></i>
        </span>
        <!-- 插槽：每个 item 的内容由外部定义 -->
        <slot name="item" :item="item" :index="index"></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, toRefs, computed } from "vue";

// 接收 props
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})

// 向父组件同步更新
const emits = defineEmits(['update:modelValue', 'change'])

const listData = computed(() => [...props.modelValue])

// 拖拽状态
const dragIndex = ref(-1)
const dragOverIndex = ref(-1)

// 拖拽逻辑
const handleDragStart = (index) => {
  dragIndex.value = index
}
const handleDragOver = (index) => {
  dragOverIndex.value = index
}
const handleDrop = (targetIndex) => {
  if (dragIndex.value === -1 || dragIndex.value === targetIndex) return

  const draggedItem = listData.value[dragIndex.value]
  listData.value.splice(dragIndex.value, 1)
  listData.value.splice(targetIndex, 0, draggedItem)

  dragIndex.value = -1
  dragOverIndex.value = -1

  emits('update:modelValue', [...listData.value])
  emits('change', [...listData.value])
}
const handleDragEnd = () => {
  dragIndex.value = -1
  dragOverIndex.value = -1
}

// 同步父级传入数据变化
watch(
  () => props.modelValue,
  (val) => {
    listData.value = [...val]
  }
)
</script>

<style scoped>

</style>
