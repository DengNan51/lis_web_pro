<template>
  <div class="header-tab-container bg-white" style="border-bottom: 1px solid #e5e6eb">
    <div class="flex items-center gap-3">
      <!-- 左侧：下拉选择小组 -->
      <div class="flex items-center gap-2 pl-[20px] pr-[8px]" style="border-right: 1px solid #e5e6eb">
        <el-dropdown @command="handleSelectGroup" trigger="click">
          <el-button text>
            <!-- {{ tempSelectedGroup }} -->
            全部
            <el-icon class="el-icon--right">
              <Plus />
            </el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="group in groupOptions" :key="group.id" :command="group.id">
                {{ group.tname }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <!-- 右侧：动态 Tabs -->
      <el-tabs v-model="activeTab" type="card" closable @tab-remove="handleTabRemove" @tab-change="handleTabChange" class="flex-1">
        <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.tname" :name="tab.id" :closable="tabs.length > 1" />
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { getCurrentUserCheckGroup } from "@/api/server/ybjy/ybjy_left_yb.js";
import useRouteStorage from "@/hooks/useRouteStorage";

const selectedGroup = defineModel("selectedGroup", {
  default: () => ({ groupId: "", groupType: "", printTemplate: "", groupName: "", graphicType: "", deliveryFlag: 0 })
});
useRouteStorage(selectedGroup, {
  key: "ybjy-selected-group"
});

const emit = defineEmits(["change"]);

// 小组选项（从接口获取）
const groupOptions = ref([]);

// 动态 Tabs
const tabs = ref([]);
useRouteStorage(tabs, {
  key: "ybjy-header-tabs"
});

// 当前激活的 Tab
const activeTab = ref("1");

// 临时选中的小组（用于下拉框）
const tempSelectedGroup = ref("");

// 监听外部传入的 selectedGroup
watch(
  () => selectedGroup.value,
  (val) => {
    if (val && val.groupId) {
      tempSelectedGroup.value = groupOptions.value.find((g) => g.id === val.groupId)?.tname;
      activeTab.value = val.groupId;
    }
  },
  { immediate: true }
);

// 下拉选择小组
const handleSelectGroup = (groupId) => {
  // 检查是否已存在
  const exists = tabs.value.find((tab) => tab.id === groupId);

  if (exists) {
    // 如果已存在，直接切换到该 tab
    activeTab.value = groupId;
    tempSelectedGroup.value = exists.tname;
    ElMessage.info(`已切换到: ${exists.tname}`);
  } else {
    // 如果不存在，新增 tab
    const group = groupOptions.value.find((g) => g.id === groupId);
    if (group) {
      tabs.value.push({
        id: group.id,
        tname: group.tname,
        spcialtyType: group.spcialtyType,
        printTemplate: group.printTemplate || "",
        graphicFlag: group.graphicFlag || "",
        graphicType: group.graphicType || "",
        deliveryFlag: group.deliveryFlag || 0
      });
      activeTab.value = groupId;
      tempSelectedGroup.value = group.tname;
      // ElMessage.success(`已切换到: ${group.tname}`);
    }
  }

  // 触发更新（传递 groupId、groupType 和 printTemplate）
  const group = groupOptions.value.find((g) => g.id === groupId);
  const selectedData = {
    groupId: groupId,
    groupType: group?.spcialtyType || "",
    printTemplate: group?.printTemplate || "",
    graphicFlag: group?.graphicFlag || "",
    graphicType: group?.graphicType || "",
    deliveryFlag: group?.deliveryFlag || 0,
    groupName: group?.tname || "",
  };
  selectedGroup.value = selectedData;
  emit("change", selectedData);
};

// 移除 Tab
const handleTabRemove = (targetId) => {
  // 至少保留一个 tab
  if (tabs.value.length <= 1) {
    ElMessage.warning("至少保留一个标签页");
    return;
  }

  const currentIndex = tabs.value.findIndex((tab) => tab.id === targetId);

  // 如果移除的是当前激活的 tab，需要切换到其他 tab
  if (targetId === activeTab.value) {
    // 切换到前一个或后一个 tab
    const nextTab = tabs.value[currentIndex + 1] || tabs.value[currentIndex - 1];
    if (nextTab) {
      activeTab.value = nextTab.id;
      tempSelectedGroup.value = nextTab.tname;
      const selectedData = {
        groupId: nextTab.id,
        groupType: nextTab.spcialtyType,
        printTemplate: nextTab.printTemplate || "",
        graphicFlag: nextTab.graphicFlag || "",
        graphicType: nextTab.graphicType || "",
        deliveryFlag: nextTab.deliveryFlag || 0,
        groupName: nextTab.tname || ""
      };
      selectedGroup.value = selectedData;
      emit("change", selectedData);
    }
  }

  // 移除 tab
  tabs.value = tabs.value.filter((tab) => tab.id !== targetId);
};

// Tab 切换
const handleTabChange = (tabId) => {
  const tab = tabs.value.find((t) => t.id === tabId);
  if (tab) {
    tempSelectedGroup.value = tab.tname;
    const selectedData = {
      groupId: tab.id,
      groupType: tab.spcialtyType,
      printTemplate: tab.printTemplate || "",
      graphicFlag: tab.graphicFlag || "",
      graphicType: tab.graphicType || "",
      deliveryFlag: tab.deliveryFlag || 0,
      groupName: tab.tname || ""
    };
    selectedGroup.value = selectedData;
    emit("change", selectedData);
  }
};

/**
 * 根据检验组数据构造选中结果
 * @param {object} group
 * @returns {{ groupId: string, groupType: string, printTemplate: string, graphicFlag: string, graphicType: string, groupName: string }}
 */
const getSelectedData = (group) => {
  return {
    groupId: group?.id || "",
    groupType: group?.spcialtyType || "",
    printTemplate: group?.printTemplate || "",
    graphicFlag: group?.graphicFlag || "",
    graphicType: group?.graphicType || "",
    deliveryFlag: group?.deliveryFlag || 0,
    groupName: group?.tname || ""
  };
};

/**
 * 根据接口分组生成 tab 数据
 * @param {object} group
 * @returns {{ id: string, tname: string, spcialtyType: string, printTemplate: string, graphicFlag: string, graphicType: string }}
 */
const getTabData = (group) => {
  return {
    id: group?.id || "",
    tname: group?.tname || "",
    spcialtyType: group?.spcialtyType || "",
    printTemplate: group?.printTemplate || "",
    graphicFlag: group?.graphicFlag || "",
    graphicType: group?.graphicType || "",
    deliveryFlag: group?.deliveryFlag || 0
  };
};

// 获取检验组列表
const getCheckGroupList = async () => {
  try {
    const res = await getCurrentUserCheckGroup();
    if (res.code == 200 && Array.isArray(res.data)) {
      groupOptions.value = res.data;
      if (!res.data.length) {
        // 接口返回空列表时清理缓存的小组，避免页面继续显示旧分组操作按钮
        tabs.value = [];
        activeTab.value = "";
        tempSelectedGroup.value = "";
        const selectedData = getSelectedData();
        selectedGroup.value = selectedData;
        emit("change", selectedData);
        return;
      }

      // 初始化时优先使用外部已恢复的小组
      const firstGroup = res.data[0];
      const selectedGroupData = res.data.find((item) => item.id == selectedGroup.value?.groupId) || firstGroup;
      const cacheTabs = Array.isArray(tabs.value) ? tabs.value : [];
      const nextTabs = cacheTabs
        .map((tab) => {
          const group = res.data.find((item) => item.id == tab.id);
          if (!group) {
            return null;
          }
          return getTabData(group);
        })
        .filter((item) => item);

      if (!nextTabs.length) {
        nextTabs.push(getTabData(selectedGroupData));
      }

      if (!nextTabs.find((item) => item.id == selectedGroupData.id)) {
        nextTabs.push(getTabData(selectedGroupData));
      }

      tabs.value = nextTabs;
      activeTab.value = selectedGroupData.id;
      tempSelectedGroup.value = selectedGroupData.tname;

      const selectedData = getSelectedData(selectedGroupData);
      selectedGroup.value = selectedData;
      emit("change", selectedData);
    }
  } catch (error) {
    console.error("获取检验组列表失败:", error);
    ElMessage.error("获取检验组列表失败");
  }
};

// 初始化
onMounted(() => {
  getCheckGroupList();
});
</script>

<style scoped lang="scss">
.header-tab-container {
  height: 40px;
  display: flex;
  align-items: center;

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
