<template>
  <div class="image-comp h-full bg-white border border-[#e5e6eb] rounded-md flex flex-col">
    <!-- 标题 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 font-semibold text-sm">
      图像信息
    </div>
    
    <!-- 图片列表 -->
    <el-scrollbar class="flex-1">
      <div class="p-3">
        <template v-if="imageList && imageList.length > 0">
          <div class="space-y-4">
            <div v-for="(image, index) in imageList" :key="image.id || index" class="image-item">
              <!-- 图片名称 -->
              <div class="text-sm font-medium mb-2 text-gray-700">
                {{ image.name }}
              </div>
              
              <!-- 图片容器 -->
              <div class="relative">
                <el-image
                  :src="image.url"
                  :preview-src-list="previewList"
                  :initial-index="index"
                  class="w-full h-[200px] object-cover rounded border"
                  fit="cover"
                  @error="handleImageError"
                  @load="handleImageLoad"
                >
                  <!-- 加载中状态 -->
                  <template #placeholder>
                    <div class="w-full h-[200px] flex items-center justify-center bg-gray-100 rounded">
                      <el-icon class="text-gray-400 text-xl">
                        <Picture />
                      </el-icon>
                    </div>
                  </template>
                  
                  <!-- 错误状态 -->
                  <template #error>
                    <div class="w-full h-[200px] flex flex-col items-center justify-center bg-gray-100 rounded">
                      <el-icon class="text-gray-400 text-xl mb-2">
                        <Picture />
                      </el-icon>
                      <span class="text-xs text-gray-500">图片加载失败</span>
                    </div>
                  </template>
                </el-image>
                
                <!-- 放大按钮 -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <el-button 
                    size="small" 
                    type="primary" 
                    :icon="ZoomIn"
                    circle
                    @click="handlePreview(index)"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>
        
        <!-- 空状态 -->
        <template v-else>
          <el-empty description="暂无图像信息" />
        </template>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Picture, ZoomIn } from '@element-plus/icons-vue';

const props = defineProps({
  imageList: {
    type: Array,
    default: () => []
  }
});

// 预览图片列表（仅包含url）
const previewList = computed(() => {
  return props.imageList.map(item => item.url).filter(Boolean);
});

// 图片预览
const handlePreview = (index) => {
  // 触发el-image的预览功能，这里通过点击图片实现
  const imageElement = document.querySelectorAll('.el-image img')[index];
  if (imageElement) {
    imageElement.click();
  }
};

// 图片加载成功
const handleImageLoad = (e) => {
  console.log('图片加载成功:', e);
};

// 图片加载失败
const handleImageError = (e) => {
  console.error('图片加载失败:', e);
};
</script>

<style scoped lang="scss">
.image-comp {
  .image-item {
    &:hover {
      .group-hover\:opacity-100 {
        opacity: 1;
      }
    }
  }
  
  :deep(.el-image) {
    border-radius: 6px;
    overflow: hidden;
    
    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transition: box-shadow 0.3s ease;
    }
  }
  
  :deep(.el-image__inner) {
    transition: transform 0.3s ease;
    
    &:hover {
      transform: scale(1.02);
    }
  }
}
</style>