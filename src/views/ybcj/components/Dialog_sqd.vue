<!--
 * @Description: 查看申请单弹窗组件
-->
<template>
  <el-dialog v-model="visible" title="查看申请单" width="90%" :close-on-click-modal="false" destroy-on-close top="5vh">
    <div class="flex h-[70vh] gap-4">
      <!-- 左侧：申请单缩略图列表 -->
      <div class="w-[260px] flex flex-col border border-gray-200 rounded bg-gray-50 p-2 overflow-auto">
        <div
          v-for="(item, idx) in thumbnailList"
          :key="item.index"
          class="mb-3 cursor-pointer border-2 rounded overflow-hidden transition-all flex-shrink-0"
          :class="currentPage - 1 === item.index ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-400'"
          @click="handleSelectImage(item.index)"
        >
          <img :src="item.thumbnail" :alt="`申请单${item.index + 1}`" class="w-full h-auto" />
        </div>
        <!-- 空 -->
        <el-empty v-if="thumbnailList.length === 0" description="暂无数据" />  
      </div>

      <!-- 右侧：选中的申请单大图预览 + 分页器 -->
      <div class="flex-1 flex flex-col border border-gray-200 rounded bg-white">
        <!-- 大图预览区域 -->
        <div class="flex-1 overflow-auto p-4 flex justify-center items-center bg-gray-50">
          <img v-if="currentImage" :src="currentImage" alt="申请单详情" class="max-w-full max-h-full object-contain shadow-lg" />
          <el-empty v-else description="请选择左侧申请单" />
        </div>
        
        <!-- 分页器 -->
        <div class="border-t border-gray-200 p-3 bg-white flex justify-center">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="totalItems"
            layout="prev, pager, next"
            background 
            size="large"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";

const visible = ref(false);
const currentPage = ref(1);
const pageSize = ref(1); // 每页1张图片
const totalItems = ref(0);
const allApplications = ref([]);

// 左侧缩略图列表：显示当前图片及前后各1张（共3张）
const thumbnailList = computed(() => {
  const currentIndex = currentPage.value - 1; // 当前图片索引
  const list = [];
  
  // 显示前1张、当前、后1张
  for (let i = currentIndex - 1; i <= currentIndex + 1; i++) {
    if (i >= 0 && i < allApplications.value.length) {
      list.push({
        ...allApplications.value[i],
        index: i
      });
    }
  }
  
  return list;
});

// 当前选中的大图
const currentImage = computed(() => {
  const currentIndex = currentPage.value - 1;
  if (allApplications.value.length > 0 && currentIndex >= 0 && currentIndex < allApplications.value.length) {
    return allApplications.value[currentIndex]?.fullImage;
  }
  return "";
});

// 打开弹窗
const openDialog = (applications = []) => {
  allApplications.value = applications;
  totalItems.value = applications.length;
  currentPage.value = 1;
  visible.value = true;
};

// 选择图片（点击左侧缩略图）
const handleSelectImage = (index) => {
  currentPage.value = index + 1; // 更新分页器到对应页码
};

// 分页切换（点击分页器）
const handlePageChange = (page) => {
  currentPage.value = page;
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-pagination) {
  justify-content: center;
}
</style>
