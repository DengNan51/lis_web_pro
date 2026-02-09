<template>
  <div class="h-full flex overflow-hidden p-[12px]">
    <!-- 左侧：主内容区域 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部：按钮群 -->
      <div class="flex-shrink-0 py-[8px]">
        <ButtonsComp :btn-config="btnConfig">
          <template #right>
            <!-- 列控制按钮和弹窗 -->
            <el-popover :visible="showColumnPanel" placement="bottom-start" :width="280" trigger="click" :teleported="false" @hide="showColumnPanel = false">
              <template #reference>
                <!-- <el-button type="primary" size="small" @click="toggleColumnPanel">显示列</el-button> -->
                <div class="border border-[#e5e6eb] rounded-md cursor-pointer border-solid w-[32px] h-[32px] flex items-center justify-center" @click="toggleColumnPanel">
                  <img src="@/assets/image/ybcl_view/icons/列表排序.svg" alt="" class="w-[12px] h-[12px]" />
                </div>
              </template>

              <!-- 列控制面板内容 -->
              <div>
                <div class="text-xs text-gray-500 mb-2">拖拽排序，勾选显示/隐藏</div>

                <!-- 使用拖拽组件 -->
                <DragListComp :list="columnControlsLocal" key-field="prop" @change="handleColumnOrderChange">
                  <template #default="{ item: element }">
                    <div class="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded">
                      <div class="cursor-grab active:cursor-grabbing flex items-center">
                        <el-icon class="text-gray-400">
                          <Rank />
                        </el-icon>
                      </div>
                      <el-checkbox v-model="element.visible" size="small" @click.stop @change="onColumnVisibilityChange" />
                      <span class="flex-1 text-sm font-medium">{{ element.label }}</span>
                    </div>
                  </template>
                </DragListComp>
              </div>
            </el-popover>
          </template>
        </ButtonsComp>
      </div>
      <!-- 中间：表格 -->
      <div class="flex-1 overflow-hidden pb-0">
        <ShowTable ref="tableRef" :columns="visibleColumns" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false" :is-show-selection="true">
          <!-- 结果状态列自定义 -->
          <template #resultStatus="{ row }">
            <div class="flex items-center gap-1">
              <el-icon :class="['text-sm', row.resultStatus === 'up' ? 'text-red-500' : row.resultStatus === 'down' ? 'text-blue-500' : 'text-gray-400']">
                <ArrowUp v-if="row.resultStatus === 'up'" />
                <ArrowDown v-if="row.resultStatus === 'down'" />
                <Minus v-if="row.resultStatus === 'normal'" />
              </el-icon>
            </div>
          </template>
        </ShowTable>
      </div>

      <!-- 底部：评论组件 -->
      <div class="flex-shrink-0 pt-0">
        <CommentInfo :sample-data="sampleData" :comment-info="commentInfo" @update:comment-info="handleCommentUpdate" @save="handleCommentSave" />
      </div>
    </div>

    <!-- 右侧：图片组件 -->
    <div v-if="showGraphInfo" class="w-[300px] ml-2 h-full overflow-hidden">
      <ImageComp :image-list="imageList" />
    </div>

    <!-- 危急值处理弹框 -->
    <DialogWjzcl ref="dialogWjzclRef" />

    <!-- 新增项目弹框 -->
    <DialogAddItem ref="dialogAddItemRef" @confirm="handleAddItemConfirm" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown, ArrowUp, Minus, Rank } from "@element-plus/icons-vue";
// 移除Vue3DraggableResizable依赖，使用原生JavaScript拖拽
import ShowTable from "@/components/showTable/index.vue";
import ButtonsComp from "../../../ButtonsComp/ButtonsComp.vue";
import CommentInfo from "./CommentInfo_ljz.vue";
import ImageComp from "../ImageComp.vue";
import DragListComp from "../DragListComp.vue";
import DialogWjzcl from "./Dialog_ybjg_wjzcl.vue";
import DialogAddItem from "./Dialog_ybjg_addItem.vue";
import {
  ybjy_ty_ybjg_tableList, //表格接口
  ybjy_ty_ybjg_picture, //查询图片list图片接口
  ybjy_ty_ybjg_deleteItem, //删除项目 点击删除按钮
  ybjy_ty_ybjg_save, //保存表格 点击保存按钮
  //项目处理
  ybjy_ty_xmcl_itemRecheck, //选中项目复查
  ybjy_ty_xmcl_itemRecheckUndo, //选中项目取消复查
  ybjy_ty_xmcl_sampleRecheck, //整单复查
  ybjy_ty_xmcl_sampleRecheckUndo, //整单取消复查
  ybjy_ty_xmcl_bothRecheck, //整单双向重发
  ybjy_ty_xmcl_emptyItemRecheck, //空结果双向重发
  ybjy_ty_xmcl_deleteEmptyItem //删除空结果项目
} from "@/api/server/ybjy/ybjy_right_ljz";
// 组件选项
defineOptions({
  name: "Tab_ybjg"
});

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  showGraphInfo: {
    type: Boolean,
    default: false
  },
  groupId: {
    type: [String, Number],
    default: null
  }
});

const tableRef = ref();
const commentInfo = ref({});
const dialogWjzclRef = ref();
const dialogAddItemRef = ref();

// 列控制数据的本地副本
const columnControlsLocal = ref([]);
const showColumnPanel = ref(false);

// 按钮配置
const btnConfig = ref([
  {
    label: "新增项目",
    type: "primary",
    onClick: () => handleAction("新增项目")
  },
  {
    label: "保存",
    type: "primary",
    onClick: () => handleAction("保存")
  },
  {
    label: "删除项目",
    type: "danger",
    plain: true,
    onClick: () => handleAction("删除项目")
  },
  {
    label: "上移",
    plain: true,
    onClick: () => handleAction("上移")
  },
  {
    label: "下移",
    plain: true,
    onClick: () => handleAction("下移")
  },
  {
    label: "项目处理",
    isDropdown: true,
    plain: true,
    type: "default",
    items: [
      { label: "危急值处理", onClick: () => handleWjzcl() },
      { label: "选中项目复查", onClick: () => handleAction("选中项目复查") },
      { label: "选中项目取消复查", onClick: () => handleAction("选中项目取消复查") },
      { label: "整单复查", onClick: () => handleAction("整单复查") },
      { label: "整单取消复查", onClick: () => handleAction("整单取消复查") },
      { label: "整单双向重发", onClick: () => handleAction("整单双向重发") },
      { label: "空结果双向重发", onClick: () => handleAction("空结果双向重发") },
      { label: "删除空结果项目", onClick: () => handleAction("删除空结果项目") }
]
  }
]);

// 列控制配置
const columnControls = ref([
  { prop: "groupName", label: "组合项目", visible: true, minWidth: 120 },
  { prop: "testItem", label: "检测项目", visible: true, minWidth: 100 },
  { prop: "abbreviation", label: "简称", visible: true, width: 80 },
  { prop: "reportValue", label: "报告值", visible: true, minWidth: 100 },
  { prop: "resultStatus", label: "结果状态", visible: true, width: 80, showOverflowTooltip: false },
  { prop: "unit", label: "结果单位", visible: true, width: 80 },
  { prop: "referenceRange", label: "参考范围", visible: true, minWidth: 120 },
  { prop: "originalValue", label: "原始值", visible: false, minWidth: 100 },
  { prop: "instrument", label: "检验仪器", visible: true, width: 100 },
  { prop: "testHistory", label: "历史结果", visible: false, minWidth: 120 },
  { prop: "riskRange", label: "危急值范围", visible: false, minWidth: 120 },
  { prop: "resultDescription", label: "结果说明", visible: false, minWidth: 150 }
]);

// 根据显示配置生成可见列
const visibleColumns = computed(() => {
  return columnControlsLocal.value
    .filter((col) => col.visible)
    .map((col) => ({
      prop: col.prop,
      label: col.label,
      width: col.width,
      minWidth: col.minWidth,
      showOverflowTooltip: col.showOverflowTooltip !== false
    }));
});

// 图片数据
const imageList = ref([]);

// 表格数据API
const getTableListApi = async (params) => {
  if (!props.sampleData?.sampleNo) {
    return Promise.resolve({ code: 0, data: [] });
  }
  let res = await ybjy_ty_ybjg_tableList({
    sampleId: props.sampleData.sampleNo,
    ...params
  });
  return res;
};

// 加载图片列表
const loadImageList = async () => {
  if (!props.sampleData?.sampleNo) {
    imageList.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_picture({
      sampleId: props.sampleData.sampleNo
    });

    if (res.code === 200 && res.data) {
      imageList.value = res.data.map((item, index) => ({
        id: index,
        name: item.itemName || item.itemShortName || `图片${index + 1}`,
        url: item.url
      }));
    }
  } catch (error) {
    console.error("加载图片失败:", error);
    imageList.value = [];
  }
};

// 切换列控制面板
const toggleColumnPanel = () => {
  // 强制初始化数据（用于调试）
  initColumnControls();
  showColumnPanel.value = !showColumnPanel.value;
  console.log("切换面板:", showColumnPanel.value, "数据长度:", columnControlsLocal.value.length);
  console.log("列控制数据详情:", columnControlsLocal.value);
};

// 列可见性变化处理
const onColumnVisibilityChange = () => {
  // 当列可见性改变时，触发表格重新渲染
  nextTick(() => {
    if (tableRef.value?.getList) {
      tableRef.value.getList({}, true);
    }
  });
};

// 列顺序变化处理
const handleColumnOrderChange = (newOrderedList) => {
  console.log("列顺序发生变化:", newOrderedList);

  // 更新本地数据
  columnControlsLocal.value = newOrderedList;

  // 触发表格重新渲染
  nextTick(() => {
    if (tableRef.value?.getList) {
      tableRef.value.getList({}, true);
    }
  });
};

// 清理旧的拖拽处理代码

// 移除不再需要的 handleColumnCommand 函数

// 按钮操作
const handleAction = (action) => {
  const selectedRows = tableRef.value?.elTableRef?.getSelectionRows?.() || [];

  switch (action) {
    case "新增项目":
      dialogAddItemRef.value?.open(props.sampleData);
      break;
    case "保存":
      handleSave();
      break;
    case "删除项目":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要删除的项目");
        return;
      }
      handleDeleteItem(selectedRows);
      break;
    case "上移":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要上移的项目");
        return;
      }
      ElMessage.info("执行操作: 上移");
      // TODO: 实现上移逻辑
      break;
    case "下移":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要下移的项目");
        return;
      }
      ElMessage.info("执行操作: 下移");
      // TODO: 实现下移逻辑
      break;
    case "选中项目复查":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要复查的项目");
        return;
      }
      handleItemRecheck(selectedRows);
      break;
    case "选中项目取消复查":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要取消复查的项目");
        return;
      }
      handleItemRecheckUndo(selectedRows);
      break;
    case "整单复查":
      handleSampleRecheck();
      break;
    case "整单取消复查":
      handleSampleRecheckUndo();
      break;
    case "整单双向重发":
      handleBothRecheck();
      break;
    case "空结果双向重发":
      handleEmptyItemRecheck();
      break;
    case "删除空结果项目":
      handleDeleteEmptyItem();
      break;
    default:
      ElMessage.info(`执行操作: ${action}`);
  }
};

// 危急值处理
const handleWjzcl = () => {
  dialogWjzclRef.value?.open(props.groupId);
};

// 选中项目复查
const handleItemRecheck = async (rows) => {
  try {
    const ids = rows.map((row) => row.id);
    const res = await ybjy_ty_xmcl_itemRecheck({ ids });
    if (res.code === 200) {
      ElMessage.success("选中项目复查成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("选中项目复查失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 选中项目取消复查
const handleItemRecheckUndo = async (rows) => {
  try {
    const ids = rows.map((row) => row.id);
    const res = await ybjy_ty_xmcl_itemRecheckUndo({ ids });
    if (res.code === 200) {
      ElMessage.success("取消复查成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("取消复查失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 整单复查
const handleSampleRecheck = async () => {
  if (!props.sampleData?.sampleNo) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_sampleRecheck(props.sampleData);
    if (res.code === 200) {
      ElMessage.success("整单复查成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("整单复查失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 整单取消复查
const handleSampleRecheckUndo = async () => {
  if (!props.sampleData?.sampleNo) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_sampleRecheckUndo(props.sampleData);
    if (res.code === 200) {
      ElMessage.success("取消整单复查成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("取消整单复查失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 整单双向重发
const handleBothRecheck = async () => {
  if (!props.sampleData?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_bothRecheck(props.sampleData);
    if (res.code === 200) {
      ElMessage.success("整单双向重发成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("整单双向重发失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 空结果双向重发
const handleEmptyItemRecheck = async () => {
  if (!props.sampleData?.sampleNo) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_emptyItemRecheck(props.sampleData);
    if (res.code === 200) {
      ElMessage.success("空结果双向重发成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("空结果双向重发失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 删除空结果项目
const handleDeleteEmptyItem = async () => {
  if (!props.sampleData?.sampleNo) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_deleteEmptyItem(props.sampleData);
    if (res.code === 200) {
      ElMessage.success("删除空结果项目成功");
      tableRef.value?.getList({}, true);
    } else {
      ElMessage.error(res.message || "操作失败");
    }
  } catch (error) {
    console.error("删除空结果项目失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 保存表格数据
const handleSave = async () => {
  try {
    // 获取表格所有数据
    const tableData = tableRef.value?.tableData || [];
    
    if (tableData.length === 0) {
      ElMessage.warning("暂无数据需要保存");
      return;
    }

    const res = await ybjy_ty_ybjg_save(tableData);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      // 刷新表格
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  }
};

// 删除项目
const handleDeleteItem = async (rows) => {
  try {
    const ids = rows.map((row) => row.id);
    const res = await ybjy_ty_ybjg_deleteItem({ ids });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      // 刷新表格
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (error) {
    console.error("删除失败:", error);
    ElMessage.error(error?.message || "删除失败");
  }
};

// 新增项目确认回调
const handleAddItemConfirm = async (items) => {
  try {
    const itemIds = items.map((item) => item.id);
    const res = await ybjy_ty_ybjg_addItem({
      itemIds: itemIds,
      sampleId: props.sampleData?.sampleNo
    });

    if (res.code === 200) {
      ElMessage.success("新增项目成功");
      // 刷新表格
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    } else {
      ElMessage.error(res.message || "新增项目失败");
    }
  } catch (error) {
    console.error("新增项目失败:", error);
    ElMessage.error(error?.message || "新增项目失败");
  }
};

// 评论更新处理
const handleCommentUpdate = (data) => {
  commentInfo.value = data;
};

// 评论保存处理
const handleCommentSave = (data) => {
  console.log("保存评语:", data);
  // TODO: 实现评语保存逻辑
};

// 立即初始化列控制数据
const initColumnControls = () => {
  columnControlsLocal.value = columnControls.value.map((item) => ({
    ...item
  }));
};

// 监听 sampleData 变化，刷新数据
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal?.sampleNo) {
      // 刷新表格
      nextTick(() => {
        if (tableRef.value?.getList) {
          tableRef.value.getList({}, true);
        }
      });
      // 加载图片
      loadImageList();
    }
  },
  { immediate: true, deep: true }
);

// 组件挂载时初始化
onMounted(() => {
  // 立即初始化列控制数据
  initColumnControls();

  tableRef.value?.getList({}, true);
});

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.sampleNo) {
    // 刷新表格
    if (tableRef.value?.getList) {
      tableRef.value.getList({}, true);
    }
    // 刷新图片
    loadImageList();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss">
// 全局 popover 样式优化（保留部分深度选择器样式）
:deep(.el-popper) {
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
</style>
