<template>
  <div class="h-full w-full flex overflow-hidden bg-[#F2F2F2]">
    <!-- 左侧：名称搜索列表和检验组列表 -->
    <div class="flex flex-1">
      <!-- 名称搜索列表 -->
      <div class="h-full flex-1 flex flex-col border-r bg-[#FFFFFF] border-[#e5e6eb] pr-3">
        <div class="mb-1">
          <el-input v-model="searchKeyword" placeholder="名称搜索" suffix-icon="Search" clearable @input="handleSearch" />
        </div>
        <div class="flex-1 overflow-auto">
          <div v-for="item in filteredMenuList" :key="item.id" class="px-3 py-2 cursor-pointer rounded text-sm hover:bg-[#f5f7fa] transition-colors" :class="{ 'bg-[#ecf5ff] text-[#409eff]': selectedMenu?.id === item.id }" @click="handleMenuClick(item)">
            {{ item.name }}
          </div>
          <el-empty v-if="filteredMenuList.length === 0" description="暂无数据" :image-size="60" />
        </div>
      </div>

      <!-- 检验组列表 -->
      <div class="h-full flex flex-1 flex-col border-r border-[#e5e6eb] bg-[#FFFFFF] px-3 ml-2 mr-2">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium">检验组</span>
          <div class="flex gap-2">
            <el-button type="danger" size="small" @click="handleDeleteGroup" :disabled="selectedGroups.length === 0">删除小组</el-button>
            <el-button type="primary" size="small" @click="handleAddGroup">新增小组</el-button>
          </div>
        </div>
        <div class="flex-1 overflow-auto">
          <div v-for="item in groupList" :key="item.id" class="flex items-center gap-2 py-2 cursor-pointer hover:bg-[#f5f7fa] rounded px-2" :class="{ 'bg-[#ecf5ff]': currentGroup?.id === item.id }">
            <el-checkbox v-model="item.selected" @click.stop />
            <span class="text-sm flex-1" :class="{ 'text-[#409eff]': currentGroup?.id === item.id }" @click="handleGroupRowClick(item)">{{ item.name }}</span>
          </div>
          <el-empty v-if="groupList.length === 0" description="暂无检验组" :image-size="60" />
        </div>
      </div>
    </div>

    <!-- 右侧：默认设置 -->
    <div class="flex-1 h-full flex flex-col pl-3 bg-[#FFFFFF]">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">默认设置</span>
        <el-button type="primary" size="small" @click="handleSaveSettings" :loading="saveLoading">保存</el-button>
      </div>
      <div class="flex-1 overflow-auto border border-[#e5e6eb] rounded">
        <div v-if="settingsList.length > 0" class="p-3">
            <div v-for="item in settingsList" :key="item.id" class="w-[70%] flex items-center justify-between py-2 border-b border-[#000000] last:border-b-0">
            <span class="text-sm">{{ item.name }}</span>
            <el-checkbox v-if="item.type == '1'" class="" v-model="item.checked" />
            <div v-if="item.type == '2'" class="flex items-center">
              <el-input v-model="item.value1" class="w-[100px] mr-2" placeholder="请输入" clearable />
              <span class="">天</span>
            </div>
            <div v-if="item.type == '3'" class="flex items-center">
              <el-input v-model="item.value1" class="w-[100px] mr-2" placeholder="百分比值" clearable />
              <span class="mr-2">超过该比值是提示状态⬆⬇</span>
            </div>
            <div v-if="item.type == '4'" class="flex items-center w-[300px]">
              <el-select v-model="item.value1" placeholder="请选择" clearable>
                <el-option label="0-不采用仪器结果状态根据参考范围计算" value="1"></el-option>
                <el-option label="选项2" value="2"></el-option>
              </el-select>
            </div>
          </div>
        </div>
        <el-empty v-else description="请选择检验组" :image-size="80" class="h-full flex items-center justify-center" />
      </div>
    </div>

    <!-- 新增小组弹框 -->
    <el-dialog v-model="addGroupDialogVisible" title="添加小组" width="400px" :close-on-click-modal="false">
      <div class="max-h-[300px] overflow-auto">
        <el-checkbox-group v-model="newGroupSelected" class="flex flex-col gap-4">
          <el-checkbox v-for="item in availableGroups" :key="item.id" :label="item.id" class="!mr-0">
            {{ item.name }}
          </el-checkbox>
        </el-checkbox-group>
        <el-empty v-if="availableGroups.length === 0" description="暂无可添加的小组" :image-size="60" />
      </div>
      <template #footer>
        <el-button @click="addGroupDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddGroup" :disabled="newGroupSelected.length === 0">确认新增</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";

// 搜索关键字
const searchKeyword = ref("");

// 左侧菜单列表（模拟数据，实际从接口获取）
const menuList = ref([
  { id: 1, name: "检验项目完成校验" },
  { id: 2, name: "申请信息完成校验" },
  { id: 3, name: "检验时间校验" },
  { id: 4, name: "历史比对设置" },
  { id: 5, name: "审核设置" },
  { id: 6, name: "检验单参数设置" }
]);

// 过滤后的菜单列表
const filteredMenuList = computed(() => {
  if (!searchKeyword.value) return menuList.value;
  return menuList.value.filter((item) => item.name.includes(searchKeyword.value));
});

// 当前选中的菜单
const selectedMenu = ref(null);

// 检验组列表
const groupList = ref([]);

// 选中的检验组ID列表（用于删除）
const selectedGroups = computed(() => groupList.value.filter((g) => g.selected).map((g) => g.id));

// 当前点击的检验组（用于查询默认设置）
const currentGroup = ref(null);

// 默认设置列表
const settingsList = ref([]);

// 保存loading
const saveLoading = ref(false);

// 新增小组弹框
const addGroupDialogVisible = ref(false);
const newGroupSelected = ref([]);

// 所有可用的小组（模拟数据）
const allGroups = ref([
  { id: 101, name: "临检组" },
  { id: 102, name: "免疫组" },
  { id: 103, name: "生化组" },
  { id: 104, name: "发光组" },
  { id: 105, name: "急诊组" }
]);

// 可添加的小组（排除已添加的）
const availableGroups = computed(() => {
  const existIds = groupList.value.map((g) => g.id);
  return allGroups.value.filter((g) => !existIds.includes(g.id));
});

// 搜索处理
const handleSearch = () => {
  // 搜索时可以添加防抖
};

// 点击左侧菜单
const handleMenuClick = (item) => {
  selectedMenu.value = item;
  currentGroup.value = null;
  settingsList.value = [];
  // 根据选中的菜单查询检验组
  fetchGroupList(item.id);
};

// 获取检验组列表
const fetchGroupList = (menuId) => {
  // TODO: 调用接口获取检验组列表
  // 模拟数据
  groupList.value = [
    { id: 101, name: "临检组", selected: false },
    { id: 102, name: "免疫组", selected: false },
    { id: 103, name: "生化组", selected: false }
  ];
};

// 点击检验组行（查询默认设置）
const handleGroupRowClick = (item) => {
  currentGroup.value = item;
  // 查询该检验组的默认设置
  fetchSettings(item.id);
};

// 获取默认设置
const fetchSettings = (groupId) => {
  // TODO: 调用接口获取默认设置
  // 模拟数据
  settingsList.value = [
    { id: 1, name: "检验者与审核者不同", checked: false, type: "1" },
    { id: 2, name: "开启二审", checked: false, type: "2" },
    { id: 3, name: "审核时指定审核日期时间", checked: false, type: "3" },
    { id: 4, name: "啦啦啦", checked: false, type: "4" }
  ];
};

// 删除检验组
const handleDeleteGroup = () => {
  if (selectedGroups.value.length === 0) {
    return ElMessage.warning("请选择要删除的检验组");
  }
  const deleteIds = selectedGroups.value;
  ElMessageBox.confirm(`确定删除选中的 ${deleteIds.length} 个检验组吗？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      // TODO: 调用接口删除
      groupList.value = groupList.value.filter((g) => !deleteIds.includes(g.id));
      // 如果当前选中的组被删除了，清空右侧
      if (currentGroup.value && deleteIds.includes(currentGroup.value.id)) {
        currentGroup.value = null;
        settingsList.value = [];
      }
      ElMessage.success("删除成功");
    })
    .catch(() => {});
};

// 新增小组
const handleAddGroup = () => {
  if (!selectedMenu.value) {
    return ElMessage.warning("请先选择左侧菜单");
  }
  newGroupSelected.value = [];
  addGroupDialogVisible.value = true;
};

// 确认新增小组
const confirmAddGroup = () => {
  if (newGroupSelected.value.length === 0) {
    return ElMessage.warning("请选择要添加的小组");
  }
  // TODO: 调用接口新增
  const newGroups = allGroups.value.filter((g) => newGroupSelected.value.includes(g.id)).map((g) => ({ ...g, selected: false }));
  groupList.value = [...groupList.value, ...newGroups];
  addGroupDialogVisible.value = false;
  ElMessage.success("添加成功");
};

// ...
const handleSaveSettings = async () => {
  if (!currentGroup.value) {
    return ElMessage.warning("请先选择检验组");
  }
  saveLoading.value = true;
  try {
    // TODO: 调用接口保存设置
    const checkedSettings = settingsList.value.filter((s) => s.checked).map((s) => s.id);
    console.log("保存的设置:", checkedSettings);
    await new Promise((resolve) => setTimeout(resolve, 500)); // 模拟接口延迟
    ElMessage.success("保存成功");
  } catch (error) {
    ElMessage.error("保存失败");
  } finally {
    saveLoading.value = false;
  }
};

onMounted(() => {
  // 初始化时可以加载数据
});
</script>

<style scoped lang="scss">
:deep(.el-checkbox) {
  height: auto;
}
:deep(.el-checkbox__label) {
  color: inherit;
}
</style>