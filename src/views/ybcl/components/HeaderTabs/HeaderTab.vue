<template>
  <div class="header-tab-container bg-white py-[2px]" style="border-bottom: 1px solid #e5e6eb">
    <div class="flex items-center gap-3">
      <!-- 左侧：下拉选择小组 -->
      <div class="flex items-center gap-2 pl-[20px] pr-[8px]" style="border-right: 1px solid #e5e6eb">
        <el-dropdown @command="handleSelectGroup" trigger="click">
          <el-button text>
            {{ tempSelectedGroup }}
            <el-icon class="el-icon--right">
              <Plus />
            </el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="group in groupOptions" :key="group.value" :command="group.value">
                {{ group.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <!-- 右侧：动态 Tabs -->
      <el-tabs v-model="activeTab" type="card" closable @tab-remove="handleTabRemove" @tab-change="handleTabChange" class="flex-1">
        <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.label" :name="tab.value" :closable="tabs.length > 1" />
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Plus } from "@element-plus/icons-vue";

const props = defineProps({
  selectedGroup: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["update:selectedGroup", "change"]);

// 小组选项
const groupOptions = ref([
  { label: "临检组", value: "1" },
  { label: "微生物组", value: "2" }
]);

// 动态 Tabs
const tabs = ref([]);

// 当前激活的 Tab
const activeTab = ref("1");

// 临时选中的小组（用于下拉框）
const tempSelectedGroup = ref("");

// 监听外部传入的 selectedGroup
watch(
  () => props.selectedGroup,
  (val) => {
    if (val) {
      tempSelectedGroup.value = groupOptions.value.find((g) => g.value === val)?.label;
      activeTab.value = val;
    }
  },
  { immediate: true }
);

// 下拉选择小组
const handleSelectGroup = (groupValue) => {
  // 检查是否已存在
  const exists = tabs.value.find((tab) => tab.value === groupValue);

  if (exists) {
    // 如果已存在，直接切换到该 tab
    activeTab.value = groupValue;
    tempSelectedGroup.value = exists.label;
    ElMessage.info(`已切换到: ${exists.label}`);
  } else {
    // 如果不存在，新增 tab
    const group = groupOptions.value.find((g) => g.value === groupValue);
    if (group) {
      tabs.value.push({
        value: group.value,
        label: group.label
      });
      activeTab.value = groupValue;
      tempSelectedGroup.value = group.label;
      ElMessage.success(`已添加: ${group.label}`);
    }
  }

  // 触发更新
  emit("update:selectedGroup", groupValue);
  emit("change", groupValue);
};

// 移除 Tab
const handleTabRemove = (targetName) => {
  // 至少保留一个 tab
  if (tabs.value.length <= 1) {
    ElMessage.warning("至少保留一个标签页");
    return;
  }

  const currentIndex = tabs.value.findIndex((tab) => tab.value === targetName);

  // 如果移除的是当前激活的 tab，需要切换到其他 tab
  if (targetName === activeTab.value) {
    // 切换到前一个或后一个 tab
    const nextTab = tabs.value[currentIndex + 1] || tabs.value[currentIndex - 1];
    if (nextTab) {
      activeTab.value = nextTab.value;
      tempSelectedGroup.value = nextTab.label;
      emit("update:selectedGroup", nextTab.value);
      emit("change", nextTab.value);
    }
  }

  // 移除 tab
  tabs.value = tabs.value.filter((tab) => tab.value !== targetName);
};

// Tab 切换
const handleTabChange = (tabValue) => {
  const tab = tabs.value.find((t) => t.value === tabValue);
  if (tab) {
    tempSelectedGroup.value = tab.label;
  }
  console.log("tabValue", tabValue);
  emit("update:selectedGroup", tabValue);
  emit("change", tabValue);
};
// 初始化默认tab
onMounted(() => {
  if (groupOptions.value.length > 0) {
    tabs.value = [groupOptions.value[0]];
    activeTab.value = groupOptions.value[0].value;
    tempSelectedGroup.value = groupOptions.value[0].label;
    emit("update:selectedGroup", groupOptions.value[0].value);
  }
});
</script>

<style scoped lang="scss">
.header-tab-container {
  :deep(.el-tabs__header) {
    margin: 0;
    border-bottom: none;
  }

  :deep(.el-tabs__nav) {
    border: none;
  }

  :deep(.el-tabs__item) {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    margin-right: 8px;
    padding: 2px 8px;
    line-height: 22px;
    height: 26px;
    box-sizing: border-box;
    &.is-active {
      background: #3562ec;
      color: #fff;
      border-color: #3562ec;
      border-left: 1px solid #3562ec;
    }

    &:hover {
      color: #3562ec;
    }

    &.is-active:hover {
      color: #fff;
    }
  }

  :deep(.el-tabs__nav-wrap::after) {
    // display: none;
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
    margin-top: 0;
  }
  /* 恢复第一个 tab 的左边框 */
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item:first-child) {
    border-left: 1px solid #e4e7ed !important;
  }

  /* 第一个 tab 处于激活时的左边框颜色 */
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active:first-child) {
    border-left-color: #3562ec !important;
  }
}
</style>
