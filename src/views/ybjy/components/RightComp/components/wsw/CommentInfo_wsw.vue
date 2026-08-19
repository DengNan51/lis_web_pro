<template>
  <div class="comment-info bg-white border border-[#e5e6eb] rounded-md">
    <!-- 标题栏 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 flex items-center justify-between">
      <div class="font-semibold text-sm">详细评语</div>
      <div class="flex items-center gap-2">
        <el-button size="small" type="primary" @click="handleSave">保存</el-button>
        <el-button size="small" @click="handleClear">清空</el-button>
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="p-3">
      <!-- 耐药表型 -->
      <div class="mb-4">
        <div class="text-sm font-medium mb-2 text-gray-700">耐药表型</div>
        <el-select
          v-model="commentData.resistanceType"
          placeholder="请选择"
          clearable
          class="w-full"
        >
          <el-option
            v-for="item in resistanceOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </div>
      
      <!-- 详细评语 -->
      <div class="mb-4">
        <div class="text-sm font-medium mb-2 text-gray-700">详细评语</div>
        <el-input
          v-model="commentData.detailComment"
          type="textarea"
          :rows="4"
          placeholder="请输入详细评语..."
          maxlength="500"
          show-word-limit
        />
      </div>
      
      <!-- 操作人信息 -->
      <div class="text-xs text-gray-500 flex items-center justify-between">
        <div>
          操作人: {{ commentData.operator || '迪通热玛' }}
        </div>
        <div>
          操作时间: {{ commentData.operateTime || '2025.12.12 12:00:01' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  // 评论数据
  commentInfo: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['update:commentInfo', 'save']);

// 耐药表型选项
const resistanceOptions = ref([
  { label: '请选择', value: '' },
  { label: '敏感', value: 'sensitive' },
  { label: '耐药', value: 'resistant' },
  { label: '中度敏感', value: 'intermediate' },
  { label: '未确定', value: 'undetermined' }
]);

// 评论数据
const commentData = reactive({
  resistanceType: '',
  detailComment: '',
  operator: '迪通热玛',
  operateTime: '2025.12.12 12:00:01'
});

// 监听props变化，更新本地数据
watch(() => props.commentInfo, (newVal) => {
  if (newVal) {
    Object.assign(commentData, newVal);
  }
}, { immediate: true, deep: true });

// 监听本地数据变化，向外传递
watch(commentData, (newVal) => {
  emit('update:commentInfo', { ...newVal });
}, { deep: true });

// 保存评语
const handleSave = () => {
  if (!commentData.detailComment?.trim()) {
    ElMessage.warning('请输入详细评语');
    return;
  }
  
  // 更新操作时间
  commentData.operateTime = new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).replace(/\//g, '.').replace(',', '');
  
  emit('save', { ...commentData });
  ElMessage.success('评语保存成功');
};

// 清空评语
const handleClear = () => {
  commentData.resistanceType = '';
  commentData.detailComment = '';
  ElMessage.info('评语已清空');
};
</script>

<style scoped lang="scss">
.comment-info {
  :deep(.el-textarea__inner) {
    resize: none;
  }
  
  :deep(.el-input__count) {
    background: transparent;
    font-size: 12px;
  }
}
</style>
