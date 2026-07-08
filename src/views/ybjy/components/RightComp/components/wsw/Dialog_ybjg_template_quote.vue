<template>
  <el-dialog v-model="visible" width="560px" :close-on-click-modal="false" destroy-on-close draggable class="ybjg-template-quote-dialog">
    <template #header>
      <div class="template-dialog-header">
        <span class="template-dialog-title">模板引用</span>
      </div>
    </template>
    <div class="template-dialog-body">
      <div class="template-dialog-toolbar">
        <el-input v-model="searchKeyword" placeholder="关键字查询" clearable class="template-search-input">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" plain>模板维护</el-button>
      </div>
      <div class="template-dialog-content">
        <div class="template-result-panel">
          <el-table ref="templateTableRef" :data="filteredTemplateItems" height="100%" border highlight-current-row @current-change="handleTemplateClick">
            <el-table-column prop="index" label="序号" width="70" />
            <el-table-column prop="label" label="结果描述" min-width="180" show-overflow-tooltip />
            <template #empty>
              <div class="template-empty-text">暂无数据</div>
            </template>
          </el-table>
        </div>
        <div class="template-category-panel">
          <div v-for="category in templateCategoryList" :key="category.id" class="template-category-item" :class="{ 'is-active': activeCategoryId == category.id }" @click="handleCategoryClick(category)">
            {{ category.label }}
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { Search } from "@element-plus/icons-vue";

const visible = ref(false);
const templateTableRef = ref();
const searchKeyword = ref("");
const activeCategoryId = ref("jh");
const currentTemplateId = ref("jh-1");

// 模板分类展示数据
const templateCategoryList = ref([
  { id: "jh", label: "结核菌涂片检查" },
  { id: "db", label: "细菌培养（大便）" },
  { id: "bb", label: "细菌培养（白带）" },
  { id: "zdy", label: "自定义分类" },
  { id: "yy", label: "细菌培养（痰液）" },
  { id: "niao", label: "细菌培养（尿）" },
  { id: "zjjc", label: "真菌涂片检查" },
  { id: "tsjc", label: "特殊细菌涂片检查" }
]);

// 模板结果展示数据
const templateItemList = ref([
  { id: "jh-1", categoryId: "jh", index: 1, label: "三度清洁" },
  { id: "jh-2", categoryId: "jh", index: 2, label: "四度清洁" },
  { id: "jh-3", categoryId: "jh", index: 3, label: "涂片查到酵母样菌" },
  { id: "jh-4", categoryId: "jh", index: 4, label: "未见抗酸杆菌" },
  { id: "db-1", categoryId: "db", index: 1, label: "培养未见致病菌生长" },
  { id: "db-2", categoryId: "db", index: 2, label: "培养见肠道正常菌群" },
  { id: "bb-1", categoryId: "bb", index: 1, label: "可见少量革兰阳性杆菌" },
  { id: "yy-1", categoryId: "yy", index: 1, label: "培养见白色念珠菌生长" },
  { id: "niao-1", categoryId: "niao", index: 1, label: "培养见大肠埃希菌生长" },
  { id: "zjjc-1", categoryId: "zjjc", index: 1, label: "镜检可见真菌孢子" },
  { id: "tsjc-1", categoryId: "tsjc", index: 1, label: "涂片未见特殊细菌" }
]);

// 当前分类和关键字过滤模板
const filteredTemplateItems = computed(() => {
  let currentList = templateItemList.value.filter((item) => item.categoryId == activeCategoryId.value);
  if (!searchKeyword.value) {
    return currentList;
  }
  return currentList.filter((item) => item.label.includes(searchKeyword.value));
});

// 打开弹窗时重置默认展示状态
const open = () => {
  visible.value = true;
  searchKeyword.value = "";
  activeCategoryId.value = "jh";
  currentTemplateId.value = "jh-1";
  setCurrentTemplateRow();
};

// 分类切换
const handleCategoryClick = (category) => {
  activeCategoryId.value = category.id;
  const firstItem = templateItemList.value.find((item) => item.categoryId == category.id);
  currentTemplateId.value = firstItem ? firstItem.id : "";
  setCurrentTemplateRow();
};

// 结果项选中
const handleTemplateClick = (item) => {
  if (!item) {
    return;
  }
  currentTemplateId.value = item.id;
};

// 同步 el-table 当前选中行
const setCurrentTemplateRow = () => {
  setTimeout(() => {
    const currentRow = filteredTemplateItems.value.find((item) => item.id == currentTemplateId.value);
    templateTableRef.value?.setCurrentRow(currentRow || null);
  }, 0);
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.template-dialog-header {
  display: flex;
  align-items: center;
  min-height: 24px;
}

.template-dialog-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.template-dialog-body {
  height: 640px;
  display: flex;
  flex-direction: column;
}

.template-dialog-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.template-search-input {
  width: 180px;
}

.template-dialog-content {
  flex: 1;
  min-height: 0;
  display: flex;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.template-result-panel {
  flex: 1;
  min-width: 0;
  border-right: 1px solid #ebeef5;
}

.template-result-header {
  height: 42px;
  display: flex;
  align-items: center;
  background: #f5f7fa;
  color: #606266;
  font-size: 14px;
  font-weight: 600;
}

.template-result-index {
  width: 56px;
  flex-shrink: 0;
  padding: 0 16px;
  box-sizing: border-box;
}

.template-result-label {
  flex: 1;
  min-width: 0;
  padding-right: 16px;
  box-sizing: border-box;
}

.template-result-list {
  height: calc(100% - 42px);
  overflow-y: auto;
}

.template-result-row {
  min-height: 44px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f2f5;
  color: #606266;
  cursor: pointer;
}

.template-result-row.is-active {
  background: #ecf5ff;
  color: #409eff;
}

.template-result-row:hover {
  background: #f5f7fa;
}

.template-empty-text {
  padding: 16px;
  color: #909399;
  text-align: center;
}

.template-category-panel {
  width: 180px;
  flex-shrink: 0;
  overflow-y: auto;
  background: #fff;
}

.template-category-item {
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-left: 3px solid transparent;
  color: #606266;
  cursor: pointer;
}

.template-category-item.is-active {
  border-left-color: #409eff;
  color: #409eff;
  background: #f5f9ff;
  font-weight: 600;
}

.template-category-item:hover {
  background: #f5f7fa;
}

:deep(.ybjg-template-quote-dialog .el-dialog__body) {
  padding-top: 10px;
}
</style>
