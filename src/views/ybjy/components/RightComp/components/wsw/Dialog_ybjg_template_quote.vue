<template>
  <el-dialog v-model="visible" width="560px" :close-on-click-modal="false" destroy-on-close draggable :modal="false" :modal-penetrable="true" class="ybjg-template-quote-dialog">
    <template #header="{ titleId, titleClass }">
      <div class="template-dialog-header">
        <div class="template-dialog-title-wrap" @click="handleToggleBody">
          <span :id="titleId" :class="titleClass">模板引用</span>
          <el-icon class="template-dialog-arrow">
            <ArrowDown v-if="bodyExpanded" />
            <ArrowUp v-else />
          </el-icon>
        </div>
      </div>
    </template>
    <transition name="template-dialog-body">
      <div v-show="bodyExpanded" class="template-dialog-body p-[16px] pt-0">
        <div class="template-dialog-toolbar">
          <el-input v-model="searchKeyword" placeholder="关键字查询" clearable class="template-search-input">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" plain @click="handleOpenTemplateManage">模板维护</el-button>
        </div>
        <div class="template-dialog-content">
          <div class="template-result-panel">
            <el-table ref="templateTableRef" :data="filteredTemplateItems" height="100%" border highlight-current-row @current-change="handleTemplateClick" @row-dblclick="handleTemplateDbClick">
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
    </transition>
    <DialogYbjgTemplateManage ref="dialogTemplateManageRef" />
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { ArrowDown, ArrowUp, Search } from "@element-plus/icons-vue";
import DialogYbjgTemplateManage from "./Dialog_ybjg_template_manage.vue";
import { microTemplateDetailList, microTemplateList } from "@/api/server/ybjy/ybjy_right_wsw";

const emit = defineEmits(["select"]);
const visible = ref(false);
const templateTableRef = ref();
const dialogTemplateManageRef = ref();
const searchKeyword = ref("");
const bodyExpanded = ref(true);
const activeCategoryId = ref("");
const currentTemplateId = ref("");
const templateCategoryList = ref([]);
const templateItemList = ref([]);
const sampleData = ref(null);
const testGroupId = ref("");

// 引用弹窗列表同样使用真实接口结果，这里保留表格绑定出口
const filteredTemplateItems = computed(() => {
  return templateItemList.value;
});

// 分类接口字段转为界面字段
const mapCategoryFromApi = (item, index) => {
  return {
    id: item.id,
    index: index + 1,
    tsort: item.tsort || index + 1,
    label: item.templateName || ""
  };
};

// 结果描述接口字段转为表格字段
const mapItemFromApi = (item, index) => {
  return {
    id: item.id,
    index: index + 1,
    tsort: item.tsort || index + 1,
    templateId: item.templateId,
    label: item.resultDescription || ""
  };
};

// 打开弹窗时查询模板分类和当前分类详情
const open = async (sample, groupId) => {
  visible.value = !visible.value;
  bodyExpanded.value = true;
  sampleData.value = sample;
  testGroupId.value = groupId;
  activeCategoryId.value = "";
  searchKeyword.value = "";
  currentTemplateId.value = "";
  await loadCategoryList();
};

// 查询模板分类列表
const loadCategoryList = async () => {
  const res = await microTemplateList({});
  const list = Array.isArray(res.data) ? res.data : [];
  templateCategoryList.value = list.map((item, index) => mapCategoryFromApi(item, index));
  activeCategoryId.value = templateCategoryList.value[0]?.id || "";
  await loadItemList();
};

// 查询当前模板下的结果描述列表
const loadItemList = async () => {
  if (!activeCategoryId.value) {
    templateItemList.value = [];
    currentTemplateId.value = "";
    await setCurrentTemplateRow();
    return;
  }
  const res = await microTemplateDetailList({
    templateId: activeCategoryId.value,
    keyword: searchKeyword.value || ""
  });
  const list = Array.isArray(res.data) ? res.data : [];
  templateItemList.value = list.map((item, index) => mapItemFromApi(item, index));
  currentTemplateId.value = templateItemList.value[0]?.id || "";
  await setCurrentTemplateRow();
};

// 分类切换
const handleCategoryClick = async (category) => {
  activeCategoryId.value = category.id;
  await loadItemList();
};

// 结果项选中
const handleTemplateClick = (item) => {
  if (!item) {
    return;
  }
  currentTemplateId.value = item.id;
};

// 双击结果项时将内容带回父组件输入框
const handleTemplateDbClick = (item) => {
  if (!item) {
    return;
  }
  emit("select", item);
};

// 打开模板维护窗口
const handleOpenTemplateManage = () => {
  dialogTemplateManageRef.value?.open(sampleData.value, testGroupId.value);
};

// 切换模板引用内容区展开收起
const handleToggleBody = () => {
  bodyExpanded.value = !bodyExpanded.value;
};

// 同步 el-table 当前选中行
const setCurrentTemplateRow = async () => {
  await nextTick();
  setTimeout(() => {
    const currentRow = filteredTemplateItems.value.find((item) => item.id == currentTemplateId.value);
    templateTableRef.value?.setCurrentRow(currentRow || null);
  }, 0);
};

// 关键字变化时重新查询当前模板详情
watch(
  () => searchKeyword.value,
  async () => {
    if (!visible.value) {
      return;
    }
    await loadItemList();
  }
);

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

.template-dialog-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

.template-dialog-arrow {
  color: #909399;
  transition: transform 0.24s ease;
}

.template-dialog-body {
  height: 640px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.template-dialog-body-enter-active,
.template-dialog-body-leave-active {
  transition: max-height 0.24s ease, opacity 0.24s ease;
  overflow: hidden;
}

.template-dialog-body-enter-from,
.template-dialog-body-leave-to {
  max-height: 0;
  opacity: 0;
}

.template-dialog-body-enter-to,
.template-dialog-body-leave-from {
  max-height: 640px;
  opacity: 1;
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
  border-left-color: var(--el-color-primary);
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  font-weight: 600;
}

.template-category-item:hover {
  background: #f5f7fa;
}

:deep(.ybjg-template-quote-dialog .el-dialog__body) {
  padding-top: 10px;
}
</style>

<style lang="scss">
.ybjg-template-quote-dialog {
  &.el-dialog {
    margin-left: auto;
    margin-right: 50px;
    padding: 0;
  }

  .el-dialog__header {
    padding: 16px;
  }
  .el-dialog__body {
    //padding: 0 16px 16px 16px;
  }
}
</style>
