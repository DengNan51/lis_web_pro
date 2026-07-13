<template>
  <el-dialog v-model="visible" title="模板维护" width="1480px" :close-on-click-modal="false" destroy-on-close class="ybjg-template-manage-dialog" append-to-body>
    <!--<template #header>-->
    <!--  <div class="template-manage-header">-->
    <!--    <span class="template-manage-title">模板维护</span>-->
    <!--  </div>-->
    <!--</template>-->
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
            <div v-for="category in categoryList" :key="category.id" class="template-manage-category-item" :class="{ 'is-active': currentCategoryId == category.id }" @click="handleCategorySelect(category)" @dblclick="handleCategoryEdit(category)">
              <el-autocomplete
                v-if="categoryEditId == category.id"
                :ref="(el) => setCategoryInputRef(el, category.id)"
                v-model="category.label"
                placeholder="请输入分类名称"
                :fetch-suggestions="getCategorySuggestions"
                :trigger-on-focus="true"
                @blur="handleCategoryEditFinish"
                @keyup.enter="handleCategoryEditFinish"
                @select="(item) => handleCategorySuggestionSelect(category, item)"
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
import { computed, nextTick, ref, watch } from "vue";
import { debounce } from "lodash-es";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown, ArrowUp, Search } from "@element-plus/icons-vue";
import { microTemplateDelete, microTemplateDetailDelete, microTemplateDetailList, microTemplateDetailSave, microTemplateList, microTemplateSave, ybjg_unsetList } from "@/api/server/ybjy/ybjy_right_wsw";

const visible = ref(false);
const itemTableRef = ref();
const searchKeyword = ref("");
const categoryList = ref([]);
const itemList = ref([]);
const currentCategoryId = ref("");
const currentItemId = ref("");
const categoryEditId = ref("");
const categoryInputRefMap = ref({});
const categorySuggestionList = ref([]);
const sampleData = ref(null);
const testGroupId = ref("");
const tempCategorySeed = ref(0);
const tempItemSeed = ref(0);

// 右侧列表已经按接口条件查询，这里只保留表格绑定入口
const filteredItemList = computed(() => {
  return itemList.value;
});

// 视图字段与接口字段显式转换，避免直接混用接口结构
const mapCategoryFromApi = (item, index) => {
  return {
    id: item.id,
    tsort: item.tsort || index + 1,
    index: index + 1,
    label: item.templateName || "",
    templateName: item.templateName || ""
  };
};

// 结果描述列表统一映射为表格可直接编辑的结构
const mapItemFromApi = (item, index) => {
  return {
    id: item.id,
    templateId: item.templateId,
    tsort: item.tsort || index + 1,
    index: index + 1,
    label: item.resultDescription || "",
    resultDescription: item.resultDescription || ""
  };
};

// 保存前重建排序字段，保证提交顺序和界面顺序一致
const buildCategorySaveData = () => {
  return categoryList.value.map((item, index) => {
    return {
      ...(typeof item.id == "number" ? { id: item.id } : {}),
      tsort: index + 1,
      templateName: item.label || ""
    };
  });
};

// 保存前重建结果描述与排序字段，保证后端保存后顺序一致
const buildItemSaveData = () => {
  return itemList.value.map((item, index) => {
    return {
      ...(typeof item.id == "number" ? { id: item.id } : {}),
      templateId: item.templateId || currentCategoryId.value,
      tsort: index + 1,
      resultDescription: item.label || ""
    };
  });
};

// 接口项目列表转为自动补全建议项
const mapCategorySuggestion = (item) => {
  return {
    value: item.tname || "",
    code: item.code || "",
    nameShort: item.nameShort || "",
    enName: item.enName || ""
  };
};

// 查询新增分类可选项目列表，提示内容与新增项目保持一致
const loadCategorySuggestionList = async () => {
  if (!sampleData.value?.id) {
    categorySuggestionList.value = [];
    return;
  }
  const res = await ybjg_unsetList({
    sampleId: sampleData.value.id,
    testGroupId: testGroupId.value
  });
  const list = Array.isArray(res.data) ? res.data : [];
  categorySuggestionList.value = list.map((item) => mapCategorySuggestion(item));
};

// 按输入关键字过滤自动补全建议
const getCategorySuggestions = (queryString, cb) => {
  const keyword = queryString?.toLowerCase?.() || "";
  const list = categorySuggestionList.value.filter((item) => {
    if (!keyword) {
      return true;
    }
    return item.value.toLowerCase().includes(keyword) || item.code.toLowerCase().includes(keyword) || item.nameShort.toLowerCase().includes(keyword) || item.enName.toLowerCase().includes(keyword);
  });
  cb(list);
};

// 选中建议项后同步分类名称
const handleCategorySuggestionSelect = (category, item) => {
  if (!category) {
    return;
  }
  category.label = item?.value || "";
};

// 打开窗口时查询左侧模板分类
const open = async (sample, groupId) => {
  visible.value = true;
  sampleData.value = sample;
  testGroupId.value = groupId;
  currentCategoryId.value = "";
  searchKeyword.value = "";
  currentItemId.value = "";
  categoryEditId.value = "";
  await loadCategorySuggestionList();
  await loadCategoryList();
};

// 查询模板分类列表
const loadCategoryList = async () => {
  const res = await microTemplateList({});
  const list = Array.isArray(res.data) ? res.data : [];
  categoryList.value = list.map((item, index) => mapCategoryFromApi(item, index));
  currentCategoryId.value = categoryList.value[0]?.id || "";
  await loadItemList();
};

// 查询当前模板下的结果描述列表
const loadItemList = async () => {
  if (!currentCategoryId.value) {
    itemList.value = [];
    currentItemId.value = "";
    await setCurrentItemRow();
    return;
  }
  const res = await microTemplateDetailList({
    templateId: currentCategoryId.value,
    keyword: searchKeyword.value || ""
  });
  const list = Array.isArray(res.data) ? res.data : [];
  itemList.value = list.map((item, index) => mapItemFromApi(item, index));
  syncCurrentItemId();
  await setCurrentItemRow();
};

// 分类选中切换时重查右侧列表
const handleCategorySelect = async (row) => {
  if (!row) {
    return;
  }
  currentCategoryId.value = row.id;
  await loadItemList();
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
  tempCategorySeed.value += 1;
  const newId = `category-${tempCategorySeed.value}`;
  categoryList.value.push({
    id: newId,
    tsort: nextIndex,
    index: nextIndex,
    label: "",
    templateName: ""
  });
  currentCategoryId.value = newId;
  itemList.value = [];
  currentItemId.value = "";
  await setCurrentItemRow();
  categoryEditId.value = newId;
  await nextTick();
  categoryInputRefMap.value[newId]?.focus?.();
};

// 保存左侧分类，成功后重查，保证新 id 和排序以服务端结果为准
const handleSaveCategory = async () => {
  categoryEditId.value = "";
  await microTemplateSave(buildCategorySaveData());
  ElMessage.success("分类保存成功");
  await loadCategoryList();
};

// 删除当前分类后重查，保证左右数据和服务端保持一致
const handleDeleteCategory = async () => {
  if (!currentCategoryId.value) {
    ElMessage.warning("请先选择分类");
    return;
  }
  try {
    await ElMessageBox.confirm("删除分类后，该分类下的所有结果描述也会一并删除，确定删除吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });
    if (typeof currentCategoryId.value != "number") {
      categoryList.value = categoryList.value.filter((item) => item.id != currentCategoryId.value);
      currentCategoryId.value = categoryList.value[0]?.id || "";
      categoryEditId.value = "";
      itemList.value = [];
      currentItemId.value = "";
      await loadItemList();
      return;
    }
    await microTemplateDelete({
      ids: [currentCategoryId.value]
    });
    ElMessage.success("删除成功");
    categoryEditId.value = "";
    await loadCategoryList();
  } catch {
    ElMessage.info("已取消删除");
  }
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
  tempItemSeed.value += 1;
  const newId = `item-${tempItemSeed.value}`;
  itemList.value.push({
    id: newId,
    templateId: currentCategoryId.value,
    tsort: itemList.value.length + 1,
    index: itemList.value.length + 1,
    label: "",
    resultDescription: ""
  });
  resetItemIndex();
  currentItemId.value = newId;
  setCurrentItemRow();
};

// 保存右侧结果描述，成功后重查当前分类数据
const handleSaveItem = async () => {
  await microTemplateDetailSave(buildItemSaveData());
  ElMessage.success("结果描述保存成功");
  await loadItemList();
};

// 删除结果描述后重查，避免前端本地顺序与服务端不一致
const handleDeleteItem = async () => {
  if (!currentItemId.value) {
    ElMessage.warning("请先选择结果描述");
    return;
  }
  if (typeof currentItemId.value != "number") {
    itemList.value = itemList.value.filter((item) => item.id != currentItemId.value);
    resetItemIndex();
    syncCurrentItemId();
    await setCurrentItemRow();
    return;
  }
  await microTemplateDetailDelete({
    ids: [currentItemId.value]
  });
  ElMessage.success("删除成功");
  await loadItemList();
};

// 结果描述上移下移
const handleMoveItem = (direction) => {
  if (!currentCategoryId.value) {
    ElMessage.warning("请先选择分类");
    return;
  }
  moveRow(itemList.value, currentItemId.value, direction);
  resetItemIndex();
  setCurrentItemRow();
};

// 同步右侧当前选中结果
const syncCurrentItemId = () => {
  currentItemId.value = filteredItemList.value[0]?.id || "";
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
    item.tsort = index + 1;
  });
};

// 重置右侧序号
const resetItemIndex = () => {
  itemList.value.forEach((item, index) => {
    item.index = index + 1;
    item.tsort = index + 1;
  });
};

// 同步右侧高亮行
const setCurrentItemRow = async () => {
  await nextTick();
  const currentRow = filteredItemList.value.find((item) => item.id == currentItemId.value);
  itemTableRef.value?.setCurrentRow(currentRow || null);
};

// 关键字变化停止 300ms 后再查询，避免输入过程中重复请求
const loadItemListDebounced = debounce(async () => {
  if (!visible.value) {
    return;
  }
  await loadItemList();
}, 100);

// 搜索关键字变化时重新查询当前模板详情列表
watch(
  () => searchKeyword.value,
  () => {
    loadItemListDebounced();
  }
);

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
