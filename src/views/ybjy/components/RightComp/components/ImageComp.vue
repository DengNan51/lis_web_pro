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
                  :src="formatBase64Image(image.imageBase64)"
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

/**
 * 格式化 base64 图片数据
 * 修正后端返回的错误 MIME 类型
 * @param {string} base64Data - base64 字符串
 * @returns {string} - 完整的图片数据 URI
 */
const formatBase64Image = (base64Data) => {
  console.log(base64Data);
  if (!base64Data) return '';
  
  // 如果包含 data: 前缀，需要检查 MIME 类型是否正确
  if (base64Data.startsWith('data:')) {
    // 提取 base64 数据部分
    const base64Content = base64Data.split(',')[1];
    if (!base64Content) return base64Data;
    
    // 检测实际的图片格式
    let actualMimeType = 'image/png';
    
    if (base64Content.startsWith('/9j/')) {
      actualMimeType = 'image/jpeg';
    } else if (base64Content.startsWith('iVBORw0KGgo')) {
      actualMimeType = 'image/png';
    } else if (base64Content.startsWith('R0lGOD')) {
      actualMimeType = 'image/gif';
    } else if (base64Content.startsWith('Qk0') || base64Content.startsWith('Qk')) {
      actualMimeType = 'image/bmp';
    }
    
    // 返回修正后的数据 URI
    return `data:${actualMimeType};base64,${base64Content}`;
  }
  
  // 如果没有前缀，按原逻辑处理
  let mimeType = 'image/png';
  
  if (base64Data.startsWith('/9j/')) {
    mimeType = 'image/jpeg';
  } else if (base64Data.startsWith('iVBORw0KGgo')) {
    mimeType = 'image/png';
  } else if (base64Data.startsWith('R0lGOD')) {
    mimeType = 'image/gif';
  } else if (base64Data.startsWith('Qk0') || base64Data.startsWith('Qk')) {
    mimeType = 'image/bmp';
  }
  
  return `data:${mimeType};base64,${base64Data}`;
};

// 预览图片列表（处理后的完整 URL）
const previewList = computed(() => {
  return props.imageList
    .map(item => formatBase64Image(item.imageBase64))
    .filter(Boolean);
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