<template>
  <el-dialog v-model="visible" width="1480px" :close-on-click-modal="false" destroy-on-close draggable class="ybjg-template-manage-dialog">
    <template #header>
      <div class="template-manage-header">
        <span class="template-manage-title">模板维护</span>
      </div>
    </template>
    <div class="template-manage-body">
      <div class="template-manage-panel template-manage-left">
        <div class="template-manage-toolbar">
          <el-button type="primary" @click="handleAddCategory">添加分类</el-button>
          <el-button type="primary" @click="handleSaveCategory">保存</el-button>
          <el-button type="danger" plain @click="handleDeleteCategory">删除</el-button>
          <el-button circle plain class="template-manage-move-btn" @click="handleMoveCategory('up')">
            <el-icon><ArrowUp /></el-icon>
          </el-button>
          <el-button circle plain class="template-manage-move-btn" @click="handleMoveCategory('down')">
            <el-icon><ArrowDown /></el-icon>
          </el-button>
        </div>
        <div class="template-manage-category-card">
          <div class="template-manage-category-list">
            <div
              v-for="category in categoryList"
              :key="category.id"
              class="template-manage-category-item"
              :class="{ 'is-active': currentCategoryId == category.id }"
              @click="handleCategorySelect(category)"
              @dblclick="handleCategoryEdit(category)"
            >
              <el-input
                v-if="categoryEditId == category.id"
                :ref="(el) => setCategoryInputRef(el, category.id)"
                v-model="category.label"
                placeholder="请输入分类名称"
                @blur="handleCategoryEditFinish"
                @keyup.enter="handleCategoryEditFinish"
                @click.stop
              />
              <span v-else class="template-manage-category-text">{{ category.label || "未命名分类" }}</span>
            </div>
            <div v-if="!categoryList.length" class="template-empty-text">暂无数据</div>
          </div>
        </div>
      </div>
      <div class="template-manage-panel template-manage-right">
        <div class="template-manage-toolbar template-manage-toolbar-right">
          <div class="template-manage-toolbar-actions">
            <el-button type="primary" @click="handleAddItem">添加结果描述</el-button>
            <el-button type="primary" @click="handleSaveItem">保存</el-button>
            <el-button type="danger" plain @click="handleDeleteItem">删除</el-button>
            <el-button circle plain class="template-manage-move-btn" @click="handleMoveItem('up')">
              <el-icon><ArrowUp /></el-icon>
            </el-button>
            <el-button circle plain class="template-manage-move-btn" @click="handleMoveItem('down')">
              <el-icon><ArrowDown /></el-icon>
            </el-button>
          </div>
          <el-input v-model="searchKeyword" placeholder="关键字查询" clearable class="template-manage-search">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input> 
        </div>
        <div class="template-manage-table-wrap">
          <el-table ref="itemTableRef" row-key="id" :data="filteredItemList" height="100%" border highlight-current-row @current-change="handleItemCurrentChange">
            <el-table-column prop="index" label="序号" width="88" />
            <el-table-column label="结果描述" min-width="520">
              <template #default="{ row }">
                <el-input v-model="row.label" />
              </template>
            </el-table-column>
            <template #empty>
              <div class="template-empty-text">暂无数据</div>
            </template>
          </el-table>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown, ArrowUp, Search } from "@element-plus/icons-vue";

const visible = ref(false);
const itemTableRef = ref();
const searchKeyword = ref("");
const categoryList = ref([]);
const itemList = ref([]);
const currentCategoryId = ref("");
const currentItemId = ref("");
const categoryEditId = ref("");
const categoryInputRefMap = ref({});

// 右侧结果描述按当前分类和关键字过滤
const filteredItemList = computed(() => {
  const currentList = itemList.value.filter((item) => item.categoryId == currentCategoryId.value);
  if (!searchKeyword.value) {
    return currentList;
  }
  return currentList.filter((item) => item.label.includes(searchKeyword.value));
});

// 打开窗口时初始化左右两侧数据
const open = (categoryData = [], itemData = []) => {
  categoryList.value = categoryData.map((item, index) => {
    return {
      ...item,
      index: index + 1
    };
  });
  itemList.value = itemData.map((item, index) => {
    return {
      ...item,
      index: item.index || index + 1
    };
  });
  visible.value = true;
  searchKeyword.value = "";
  currentCategoryId.value = categoryList.value[0]?.id || "";
  currentItemId.value = "";
  categoryEditId.value = "";
  syncCurrentItemId();
  setCurrentItemRow();
};

// 分类选中切换
const handleCategorySelect = (row) => {
  if (!row) {
    return;
  }
  currentCategoryId.value = row.id;
  syncCurrentItemId();
  setCurrentItemRow();
};

// 结果描述当前行切换
const handleItemCurrentChange = (row) => {
  if (!row) {
    return;
  }
  currentItemId.value = row.id;
};

// 记录左侧分类输入框引用
const setCategoryInputRef = (el, id) => {
  if (!id) {
    return;
  }
  if (!el) {
    delete categoryInputRefMap.value[id];
    return;
  }
  categoryInputRefMap.value[id] = el;
};

// 左侧分类进入编辑
const handleCategoryEdit = async (row) => {
  if (!row?.id) {
    return;
  }
  currentCategoryId.value = row.id;
  categoryEditId.value = row.id;
  await nextTick();
  categoryInputRefMap.value[row.id]?.focus?.();
};

// 左侧分类结束编辑
const handleCategoryEditFinish = () => {
  categoryEditId.value = "";
};

// 新增分类
const handleAddCategory = async () => {
  const nextIndex = categoryList.value.length + 1;
  const newId = `category-${Date.now()}`;
  categoryList.value.push({
    id: newId,
    index: nextIndex,
    label: ""
  });
  currentCategoryId.value = newId;
  syncCurrentItemId();
  setCurrentItemRow();
  categoryEditId.value = newId;
  await nextTick();
  categoryInputRefMap.value[newId]?.focus?.();
};

// 分类保存占位
const handleSaveCategory = () => {
  categoryEditId.value = "";
  ElMessage.success("分类保存成功");
};

// 删除当前分类
const handleDeleteCategory = () => {
  if (!currentCategoryId.value) {
    ElMessage.warning("请先选择分类");
    return;
  }
  categoryList.value = categoryList.value.filter((item) => item.id != currentCategoryId.value);
  itemList.value = itemList.value.filter((item) => item.categoryId != currentCategoryId.value);
  resetCategoryIndex();
  currentCategoryId.value = categoryList.value[0]?.id || "";
  categoryEditId.value = "";
  syncCurrentItemId();
  setCurrentItemRow();
};

// 分类上移下移
const handleMoveCategory = (direction) => {
  moveRow(categoryList.value, currentCategoryId.value, direction);
  resetCategoryIndex();
};

// 新增结果描述
const handleAddItem = () => {
  if (!currentCategoryId.value) {
    ElMessage.warning("请先选择分类");
    return;
  }
  const currentGroup = itemList.value.filter((item) => item.categoryId == currentCategoryId.value);
  const newId = `item-${Date.now()}`;
  itemList.value.push({
    id: newId,
    categoryId: currentCategoryId.value,
    index: currentGroup.length + 1,
    label: ""
  });
  resetItemIndex(currentCategoryId.value);
  currentItemId.value = newId;
  setCurrentItemRow();
};

// 结果描述保存占位
const handleSaveItem = () => {
  ElMessage.success("结果描述保存成功");
};

// 删除结果描述
const handleDeleteItem = () => {
  if (!currentItemId.value) {
    ElMessage.warning("请先选择结果描述");
    return;
  }
  const targetCategoryId = currentCategoryId.value;
  itemList.value = itemList.value.filter((item) => item.id != currentItemId.value);
  resetItemIndex(targetCategoryId);
  syncCurrentItemId();
  setCurrentItemRow();
};

// 结果描述上移下移
const handleMoveItem = (direction) => {
  if (!currentCategoryId.value) {
    ElMessage.warning("请先选择分类");
    return;
  }
  const currentGroup = itemList.value.filter((item) => item.categoryId == currentCategoryId.value);
  moveRow(currentGroup, currentItemId.value, direction);
  replaceCurrentGroup(currentGroup);
  resetItemIndex(currentCategoryId.value);
  setCurrentItemRow();
};

// 同步右侧当前选中结果
const syncCurrentItemId = () => {
  currentItemId.value = filteredItemList.value[0]?.id || "";
};

// 按当前分类替换右侧分组顺序
const replaceCurrentGroup = (currentGroup) => {
  const currentGroupMap = new Map(currentGroup.map((item) => [item.id, item]));
  itemList.value = itemList.value.map((item) => {
    if (item.categoryId != currentCategoryId.value) {
      return item;
    }
    return currentGroupMap.get(item.id);
  });
};

// 通用行移动
const moveRow = (list, currentId, direction) => {
  if (!currentId) {
    ElMessage.warning("请先选择数据");
    return;
  }
  const currentIndex = list.findIndex((item) => item.id == currentId);
  if (currentIndex == -1) {
    return;
  }
  const targetIndex = direction == "up" ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= list.length) {
    return;
  }
  [list[currentIndex], list[targetIndex]] = [list[targetIndex], list[currentIndex]];
};

// 重置左侧序号
const resetCategoryIndex = () => {
  categoryList.value.forEach((item, index) => {
    item.index = index + 1;
  });
};

// 重置右侧序号
const resetItemIndex = (categoryId) => {
  itemList.value
    .filter((item) => item.categoryId == categoryId)
    .forEach((item, index) => {
      item.index = index + 1;
    });
};

// 同步右侧高亮行
const setCurrentItemRow = async () => {
  await nextTick();
  const currentRow = filteredItemList.value.find((item) => item.id == currentItemId.value);
  itemTableRef.value?.setCurrentRow(currentRow || null);
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.template-manage-header {
  display: flex;
  align-items: center;
  min-height: 24px;
}

.template-manage-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.template-manage-body {
  height: 680px;
  display: flex;
  overflow: hidden;
  border-top: 1px solid #ebeef5;
}

.template-manage-panel {
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 12px 20px 0;
}

.template-manage-left {
  width: 512px;
  flex-shrink: 0;
  border-right: 1px solid #ebeef5;
}

.template-manage-right {
  flex: 1;
}

.template-manage-toolbar {
  display: flex;
  align-items: center;
  //gap: 8px;
  margin-bottom: 8px;
}

.template-manage-toolbar-right {
  justify-content: space-between;
}

.template-manage-toolbar-actions {
  display: flex;
  align-items: center;
  //gap: 12px;
}

.template-manage-move-btn {
  width: 32px;
  height: 32px;
  border-color: transparent;
  background: #edf4ff;
  color: #2f6eea;
}

.template-manage-category-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.template-manage-category-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 8px;
}

.template-manage-category-item {
  min-height: 32px;
  display: flex;
  align-items: center;
  padding: 0 18px;
  margin-bottom: 12px;
  border: 1px solid transparent;
  border-radius: 14px;
  color: #303133;
  //font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.template-manage-category-text {
  width: 100%;
}

.template-manage-category-item.is-active {
  background: #dce8ff;
  color: #303133;
}

.template-manage-category-item:hover {
  background: #f5f9ff;
}

.template-manage-search {
  width: 380px;
}

.template-manage-table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.template-empty-text {
  padding: 16px;
  color: #909399;
  text-align: center;
}

:deep(.ybjg-template-manage-dialog .el-dialog__header) {
  padding: 20px 24px;
  margin-right: 0;
  border-bottom: 1px solid #ebeef5;
}

:deep(.ybjg-template-manage-dialog .el-dialog__body) {
  padding: 0;
}

:deep(.ybjg-template-manage-dialog .el-input__wrapper) {
  min-height: 44px;
  border-radius: 8px;
}

:deep(.ybjg-template-manage-dialog .el-table th.el-table__cell) {
  height: 56px;
  background: #f4f7fd;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

:deep(.ybjg-template-manage-dialog .el-table .el-table__cell) {
  padding: 0;
}

:deep(.ybjg-template-manage-dialog .el-table__row) {
  height: 58px;
}

:deep(.ybjg-template-manage-dialog .el-table .current-row > td.el-table__cell) {
  background: #f7fbff;
}
</style>
