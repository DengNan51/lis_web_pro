<template>
  <div class="h-full w-full flex overflow-hidden bg-[#F2F2F2]">
    <!-- 左侧：名称搜索列表（二级参数类型列表） -->
    <div class="flex flex-1">
      <div class="h-full flex-1 flex flex-col border-r bg-[#FFFFFF] border-[#e5e6eb] pr-3">
        <div class="mb-1">
          <!-- 左侧搜索框：根据关键字过滤左侧列表 -->
          <el-input v-model="searchKeyword" placeholder="名称搜索" suffix-icon="Search" clearable @change="fetchMenuList" />
        </div>
        <div class="flex-1 overflow-auto">
          <!-- 左侧列表：显示二级参数类型 -->
          <div v-for="item in menuList" :key="item.id" class="px-3 py-2 cursor-pointer rounded text-sm hover:bg-[#f5f7fa] transition-colors" :class="{ 'bg-[#ecf5ff] text-[#409eff]': selectedMenu?.id === item.id }" @click="handleMenuClick(item)">
            {{ item.tname }}
          </div>
          <el-empty v-if="menuList.length === 0" description="暂无数据" :image-size="60" />
        </div>
      </div>

      <!-- 中间：检验组列表 -->
      <div class="h-full flex flex-1 flex-col border-r border-[#e5e6eb] bg-[#FFFFFF] px-3 ml-2 mr-2">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium">检验组</span>
          <div class="flex gap-2">
            <!-- 删除小组按钮：需要勾选检验组后才可用 -->
            <el-button type="danger" size="small" @click="handleDeleteGroup" :disabled="selectedGroups.length === 0">删除小组</el-button>
            <!-- 新增小组按钮：需要先选择左侧菜单 -->
            <el-button type="primary" size="small" @click="handleAddGroup">新增小组</el-button>
          </div>
        </div>
        <div class="flex-1 overflow-auto">
          <!-- 默认通用：始终存在，不带复选框，点击查询右侧默认设置 -->
          <div class="flex items-center gap-2 py-2 cursor-pointer hover:bg-[#f5f7fa] rounded px-2" :class="{ 'bg-[#ecf5ff]': currentGroup?.isCommon }" @click="handleCommonGroupClick">
            <span class="text-sm flex-1" :class="{ 'text-[#409eff]': currentGroup?.isCommon }">默认通用</span>
          </div>
          <!-- 检验组列表项：勾选用于删除，点击名称查询右侧设置 -->
          <div v-for="item in groupList" :key="item.id" class="flex items-center gap-2 py-2 cursor-pointer hover:bg-[#f5f7fa] rounded px-2" :class="{ 'bg-[#ecf5ff]': currentGroup?.id === item.id }">
            <el-checkbox v-model="item.selected" @click.stop />
            <span class="text-sm flex-1" :class="{ 'text-[#409eff]': currentGroup?.id === item.id }" @click="handleGroupRowClick(item)">
              {{ item.tname }}
            </span>
          </div>
          <el-empty v-if="groupList.length === 0" description="暂无检验组" :image-size="60" />
        </div>
      </div>
    </div>

    <!-- 右侧：默认设置（参数配置列表） -->
    <div class="flex-1 h-full flex flex-col pl-3 bg-[#FFFFFF]">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">默认设置</span>
        <!-- 保存按钮：保存右侧参数设置 -->
        <el-button type="primary" size="small" @click="handleSaveSettings">保存</el-button>
      </div>
      <div class="flex-1 overflow-auto border border-[#e5e6eb] rounded">
        <div v-if="settingsList.length > 0" class="p-3">
          <!-- 根据 valueType 渲染不同的控件：check=复选框, select=下拉框, input=输入框 -->
          <div v-for="item in settingsList" :key="item.id" class="w-[70%] flex items-center justify-between py-2 border-b border-[#000000] last:border-b-0">
            <span class="text-sm">{{ item.paramName }}</span>
            <div class="flex w-[300px] shrink-0 items-center gap-2 justify-end">
              <!--前面-->
              <template v-if="item.inputPosition == 'before' && !isNodeTimeoutConfig(item.paramCode)">
                <div v-if="item.inputDescription || item.inputDescriptionType" :class="item.inputDescriptionType ? 'flex-1' : ''">
                  <el-checkbox v-if="item.inputDescriptionType == 'check'" v-model="item.inputDescription" true-value="1" false-value="0" />
                  <el-input v-else-if="item.inputDescriptionType == 'input'" v-model="item.inputDescription" class="w-full" placeholder="请输入" clearable />
                  <el-select v-else-if="item.inputDescriptionType == 'select'" v-model="item.inputDescription" class="w-full" placeholder="请选择">
                    <el-option v-for="(option, index) in parseValueDescription(item.valueDescription)" :key="index" :label="option.tname" :value="option.id" />
                  </el-select>
                  <span v-else class="flex-shrink-0">{{ item.inputDescription }}</span>
                </div>
              </template>

              <!-- 主控件：按 valueType 渲染参数值 -->
              <div class="flex-1 flex justify-end">
                <NodeTimeoutConfig v-if="isNodeTimeoutConfig(item.paramCode)" :key="`${currentGroup?.id}-${item.id}`" v-model="item.paramValue" :group-name="currentGroup.tname" :disabled="currentGroup.isCommon" @confirm="handleSaveSettings" />
                <el-checkbox v-else-if="item.valueType == 'check'" v-model="item.paramValue" true-value="1" false-value="0" />
                <el-input v-else-if="item.valueType == 'input'" v-model="item.paramValue" class="w-full" placeholder="请输入" clearable />
                <el-select v-else-if="item.valueType == 'select'" v-model="item.paramValue" class="w-full" placeholder="请选择">
                  <el-option v-for="(option, index) in parseValueDescription(item.valueDescription)" :key="index" :label="option.tname" :value="option.id" />
                </el-select>
              </div>

              <!--后面-->
              <template v-if="item.inputPosition == 'after' && !isNodeTimeoutConfig(item.paramCode)">
                <div v-if="item.inputDescription || item.inputDescriptionType" :class="item.inputDescriptionType ? 'flex-1' : ''">
                  <el-checkbox v-if="item.inputDescriptionType == 'check'" v-model="item.inputDescription" true-value="1" false-value="0" />
                  <el-input v-else-if="item.inputDescriptionType == 'input'" v-model="item.inputDescription" class="w-full" placeholder="请输入" clearable />
                  <el-select v-else-if="item.inputDescriptionType == 'select'" v-model="item.inputDescription" class="w-full" placeholder="请选择">
                    <el-option v-for="(option, index) in parseValueDescription(item.valueDescription)" :key="index" :label="option.tname" :value="option.id" />
                  </el-select>
                  <span v-else class="flex-shrink-0">{{ item.inputDescription }}</span>
                </div>
              </template>
            </div>
          </div>
        </div>
        <el-empty v-else description="请选择检验组" :image-size="80" class="h-full flex items-center justify-center" />
      </div>
    </div>

    <!-- 新增小组弹框 -->
    <el-dialog v-model="addGroupDialogVisible" title="添加小组" width="400px" :close-on-click-modal="false">
      <div class="max-h-[300px] overflow-auto">
        <!-- 可添加的小组列表（未关联的小组） -->
        <el-checkbox-group v-model="newGroupSelected" class="flex flex-col gap-4">
          <el-checkbox v-for="item in availableGroups" :key="item.id" :label="item.id" class="!mr-0">
            {{ item.tname }}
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
import { ref, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import NodeTimeoutConfig from "./NodeTimeoutConfig.vue";
import { isNodeTimeoutConfig, parseTimeoutRules } from "./nodeTimeoutConfig.js";
import {
  getSubcategoryParamType, // 查询左侧列表
  getTestGroupList, // 查询中间的小组列表（已关联的检验组）
  getTestGroupUnSetList, // 查询新增弹框中的列表（未关联的检验组）
  getTestGroupAdd, // 新增小组（关联检验组）
  getTestGroupDelete, // 删除小组（取消关联）
  getPageByTestGroup // 查询右侧列表（参数配置）
} from "@/api/server/xtsz/jcsjsz/xtcssz.js";
import {
  getParamsValue // 保存右侧参数设置
} from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

// ==================== 左侧列表相关 ====================

// 左侧搜索关键字
const searchKeyword = ref("");

// 左侧菜单列表数据（二级参数类型列表）
const menuList = ref([]);

// 当前选中的左侧菜单项
const selectedMenu = ref(null);

// 查询左侧列表
const fetchMenuList = async () => {
  try {
    const res = await getSubcategoryParamType({
      keyword: searchKeyword.value,
      paramType: "微生物检验" // 固定传"微生物检验"
    });
    if (res?.code === 200 || res?.code === 0) {      
      menuList.value = res.data?.records || [];
      console.log(menuList.value,'menuList.value');
      // 默认选中第一项并加载检验组
      if (menuList.value.length > 0 && !selectedMenu.value) {
        handleMenuClick(menuList.value[0]);
      }
    }
  } catch (error) {
    console.error("查询左侧列表失败:", error);
  }
};

/**
 * 点击左侧菜单项
 * 1. 设置当前选中项
 * 2. 清空中间和右侧数据
 * 3. 查询中间检验组列表
 */
const handleMenuClick = (item) => {
  selectedMenu.value = item;
  currentGroup.value = null;
  settingsList.value = [];
  fetchGroupList();
};

// ==================== 中间检验组列表相关 ====================

// 检验组列表数据
const groupList = ref([]);

// 选中的检验组ID列表（用于删除，通过勾选checkbox选中）
const selectedGroups = computed(() => groupList.value.filter((g) => g.selected).map((g) => g.id));

// 当前点击的检验组（用于查询右侧默认设置）
const currentGroup = ref(null);

// 默认通用条目
const COMMON_GROUP = { id: "__COMMON__", tname: "默认通用", isCommon: true };

//  查询中间检验组列表（已关联的检验组）
const fetchGroupList = async () => {
  if (!selectedMenu.value) return;
  try {
    const res = await getTestGroupList({
      pageNum: 1,
      pageSize: 999,
      subcategoryParamTypeId: selectedMenu.value.id
    });
    if (res?.code === 200 || res?.code === 0) {
      // 为每个检验组添加 selected 字段用于勾选
      groupList.value = (res.data?.records || []).map((item) => ({
        ...item,
        selected: false
      }));
      // 默认点击默认通用
      handleCommonGroupClick();
    }
  } catch (error) {
    console.error("查询检验组列表失败:", error);
  }
};

/**
 * 点击检验组行（查询右侧默认设置）
 */
const handleGroupRowClick = (item) => {
  currentGroup.value = item;
  fetchSettings();
};

/**
 * 点击默认通用（查询右侧默认设置，testGroupId 传空）
 */
const handleCommonGroupClick = () => {
  currentGroup.value = COMMON_GROUP;
  fetchSettings();
};

// ==================== 新增小组弹框相关 ====================

// 新增小组弹框显隐
const addGroupDialogVisible = ref(false);

// 弹框中选中的小组ID列表
const newGroupSelected = ref([]);

// 可添加的小组列表（未关联的小组）
const availableGroups = ref([]);

/**
 * 点击新增小组按钮
 * 1. 校验是否选中左侧菜单
 * 2. 查询未关联的检验组列表
 * 3. 打开弹框
 */
const handleAddGroup = async () => {
  if (!selectedMenu.value) {
    return ElMessage.warning("请先选择左侧菜单");
  }
  newGroupSelected.value = [];
  await fetchAvailableGroups();
  addGroupDialogVisible.value = true;
};

//查询可添加的小组列表（未关联的小组）

const fetchAvailableGroups = async () => {
  if (!selectedMenu.value) return;
  try {
    const res = await getTestGroupUnSetList({
      pageNum: 1,
      pageSize: 999,
      subcategoryParamTypeId: selectedMenu.value.id,
      isMicrobe:1
    });
    if (res?.code === 200 || res?.code === 0) {
      availableGroups.value = res.data?.records || [];
    }
  } catch (error) {
    console.error("查询可添加小组列表失败:", error);
  }
};

/**
 * 确认新增小组
 * 接口：getTestGroupAdd
 * 入参：{ subcategoryParamTypeId: 左侧列表id, groupIds: [选中的小组id数组] }
 * 返回：{ code, message }
 */
const confirmAddGroup = async () => {
  if (newGroupSelected.value.length === 0) {
    return ElMessage.warning("请选择要添加的小组");
  }
  try {
    const res = await getTestGroupAdd({
      subcategoryParamTypeId: selectedMenu.value.id,
      groupIds: newGroupSelected.value
    });
    if (res?.code === 200 || res?.code === 0) {
      ElMessage.success("添加成功");
      addGroupDialogVisible.value = false;
      // 刷新中间检验组列表
      fetchGroupList();
    } else {
      ElMessage.error(res?.message || "添加失败");
    }
  } catch (error) {
    console.error("新增小组失败:", error);
    // ElMessage.error("添加失败");
  }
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
    .then(async () => {
      try {
        const res = await getTestGroupDelete({
           ids: deleteIds ,
           subcategoryParamTypeId:selectedMenu.value.id, //最左侧选中数据的id
           });
        if (res?.code === 200 || res?.code === 0) {
          // 如果当前选中的组被删除了，清空右侧
          if (currentGroup.value && deleteIds.includes(currentGroup.value.id)) {
            currentGroup.value = null;
            settingsList.value = [];
          }
          ElMessage.success("删除成功");
          // 刷新中间检验组列表
          fetchGroupList();
        } else {
          ElMessage.error(res?.message || "删除失败");
        }
      } catch (error) {
        console.error("删除检验组失败:", error);
        // ElMessage.error("删除失败");
      }
    })
    .catch(() => {});
};

// ==================== 右侧默认设置相关 ====================

// 默认设置列表数据
const settingsList = ref([]);

/**
 * 解析 valueDescription 字段
 * 接口返回格式：{"1":"不允许编辑","2":"允许手工核收单编辑"}
 * 返回数组格式：[{ id: "1", tname: "不允许编辑" }, { id: "2", tname: "允许手工核收单编辑" }]
 */
const parseValueDescription = (valueDescription) => {
  if (!valueDescription) return []
  try {
    const obj = JSON.parse(valueDescription)
    // 将对象转换为数组，每项包含 id 和 tname
    return Object.entries(obj).map(([key, value]) => ({
      id: key,
      tname: value
    }))
  } catch (e) {
    console.error('解析 valueDescription 失败:', e)
    return []
  }
}

// 查询右侧默认设置（参数配置列表）
const fetchSettings = async () => {
  if (!selectedMenu.value || !currentGroup.value) return;
  try {
    const res = await getPageByTestGroup({
      pageNum: 1,
      pageSize: 999,
      subcategoryParamTypeId: selectedMenu.value.id,
      testGroupId: currentGroup.value?.isCommon ? "" : currentGroup.value.id
    });
    if (res?.code === 200 || res?.code === 0) {
      settingsList.value = res.data?.records || [];
    }
  } catch (error) {
    console.error("查询默认设置失败:", error);
  }
};

//  *保存右侧参数设置
const handleSaveSettings = async () => {
  if (!currentGroup.value) {
    return ElMessage.warning("请先选择检验组");
  }
  if (settingsList.value.length === 0) {
    return ElMessage.warning("暂无可保存的设置");
  }
  // 只校验具体检验组的超时参数，其他参数和默认通用沿用原保存逻辑。
  if (!currentGroup.value.isCommon) {
    try {
      settingsList.value.filter((item) => isNodeTimeoutConfig(item.paramCode)).forEach((item) => parseTimeoutRules(item.paramValue));
    } catch (error) {
      return ElMessage.warning(error.message);
    }
  }
  try {
    // 组装保存参数：提交参数值和前后附加输入内容
    const params = settingsList.value.map((item) => ({
      id: item.id,
      paramValue: String(item.paramValue || ""),
      inputDescription: String(item.inputDescription || "")
    }));
    const res = await getParamsValue(params);
    if (res?.code === 200 || res?.code === 0) {
      ElMessage.success("保存成功");
    } else {
      ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存设置失败:", error);
    // ElMessage.error("保存失败");
  } finally {
  }
};

onMounted(() => {
  // 页面加载时查询左侧列表
  fetchMenuList();
});
</script>

<style scoped lang="scss">
:deep(.el-checkbox) {
  height: auto;
}
:deep(.el-checkbox__label) {
  color: inherit;
}
:deep(.el-checkbox__inner) {
    height: 18px !important;
    width: 18px !important;
    border: 1.5px solid #ccc
}
</style>
