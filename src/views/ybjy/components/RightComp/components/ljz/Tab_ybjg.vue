<template>
  <div class="tab-ybjg-layout h-full flex overflow-hidden p-[12px] pt-[8px]">
    <!-- 左侧：主内容区域 -->
    <div class="flex-1 min-w-0 flex flex-col overflow-hidden">
      <!-- 中间：表格 -->
      <div class="flex-1 overflow-hidden pb-0">
        <ShowTable ref="tableRef" :columns="visibleColumns" :get-list-api="getTableListApi" :highlight-current-row="true" :row-style="getRowStyle" :selectable="isItemSelectable" :pagination-is-show="false" :is-show-selection="true" @handleCurrentChange="tableRowClick">
          <!-- 检测项目 -->
          <template #itemName="{ row }">
            <div :style="{ color: isRecheckItem(row) ? '#999999' : [2, 4, 6].includes(row.alertLevel) ? '#D54941' : [1, 3, 5].includes(row.alertLevel) ? '#3562EC' : '' }" class="flex items-center gap-1">
              {{ row.itemName }}
              <span v-if="Number(row.isRecheck) === 1" class="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] bg-[#ffd9c2] px-[4px] text-[12px] font-medium leading-none text-[#e37318]">复</span>
              <!-- 是否已发送危急值状态 -->
              <el-tooltip v-if="row.isCriticalSent === 1" :content="'发送成功'" placement="top">
                <img src="@/assets/image/ybcl_view/icons/发送成功.svg" class="w-[20px] h-[20px] ml-[4px]" alt="" />
              </el-tooltip>
              <el-tooltip v-if="row.alertLevel === 1 || row.alertLevel === 2" :content="'异常'" placement="top">
                <img :src="jgIcon" class="w-4 h-4" alt="" />
              </el-tooltip>
              <el-tooltip v-if="row.alertLevel === 3 || row.alertLevel === 4" :content="'警告'" placement="top">
                <img :src="yzjgIcon" class="w-4 h-4" alt="" />
              </el-tooltip>
              <el-tooltip v-if="row.alertLevel === 5 || row.alertLevel === 6" :content="'危急'" placement="top">
                <img :src="wjIcon" class="w-4 h-4" alt="" />
              </el-tooltip>
              <span v-if="row.isDilution === 1" :style="{ color: '#C5A12C' }" class="ml-[2px]">[稀]</span>
            </div>
          </template>
          <!-- 简称 -->
          <template #itemShortName="{ row }">
            <div :style="{ color: isRecheckItem(row) ? '#999999' : [2, 4, 6].includes(row.alertLevel) ? '#D54941' : [1, 3, 5].includes(row.alertLevel) ? '#3562EC' : '' }">{{ row.itemShortName }}</div>
          </template>
          <!-- 表头 报告值 -->
          <template #resultValue-header>
            <span class="text-[#0b5cff]">报告值</span>
          </template>
          <!-- 报告值列自定义 - 点击编辑 -->
          <template #resultValue="{ row }">
            <template v-if="isEditMode && !isRecheckItem(row)">
              <el-autocomplete
                :ref="(el) => el ? resultValueInputRefMap[row.id] = el : delete resultValueInputRefMap[row.id]"
                v-model="row.resultValue"
                :fetch-suggestions="(queryString, cb) => getResultPhraseSuggestions(queryString, cb, row)"
                :trigger-on-focus="true"
                :class="['w-full', { 'warning-input': [2, 4, 6].includes(row.alertLevel), 'blue-input': [1, 3, 5].includes(row.alertLevel) }]"
                clearable
                placeholder="请输入"
                @keydown.enter.prevent="handleResultValueEnter(row)"
              />
            </template>
            <template v-else>
              <div
                class="w-full"
                :style="{
                  color: isRecheckItem(row) ? '#999999' : [2, 4, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : [1, 3, 5].includes(row.alertLevel) ? row.resultColor || '#3562EC' : ''
                }"
              >
                {{ row.displayResultValue ?? row.resultValue }}
              </div>
            </template>
          </template>
          <!-- 结果状态列自定义 -->
          <template #resultStatus="{ row }">
            <div :style="{ color: isRecheckItem(row) ? '#999999' : [2, 4, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : [1, 3, 5].includes(row.alertLevel) ? row.resultColor || '#3562EC' : '' }">{{ [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? row.resultStatus : "" }}</div>
          </template>
          <!-- 表头 结果说明 -->
          <template #resultDescription-header>
            <span class="text-[#0b5cff]">结果说明</span>
          </template>
          <!-- 结果说明 -->
          <template #resultDescription="{ row }">
            <template v-if="isEditMode && !isRecheckItem(row)">
              <el-select v-model="row.resultDescription" filterable allow-create default-first-option :reserve-keyword="false" clearable placeholder="请选择/输入">
                <el-option v-for="(item, index) in row.itemPhrase || []" :key="index" :label="item" :value="item" />
              </el-select>
            </template>
            <template v-else>
              <div class="w-full">
                {{ row.resultDescription }}
              </div>
            </template>
          </template>
        </ShowTable>
      </div>

      <!-- 底部：评论组件（悬浮，不占用表格空间） -->
      <!--<div class="comment-info-panel">-->
      <!--  <CommentInfo :sample-data="sampleData" :comment-info="commentInfo" @update:comment-info="handleCommentUpdate" @save="handleCommentSave" />-->
      <!--</div>-->
    </div>

    <!-- 右侧：图像信息抽屉 -->
    <div v-if="showGraphInfo" :class="['image-drawer', { 'image-drawer-open': isImageDrawerOpen, 'image-drawer-close': !isImageDrawerOpen }]">
      <div v-show="isImageDrawerOpen" class="image-drawer-panel">
        <ImageComp :image-list="imageList" />
      </div>
      <!-- 抽屉开关：控制图像区展开和收起 -->
      <div class="image-drawer-toggle" @click="toggleImageDrawer">
        <el-icon class="image-drawer-toggle-icon">
          <ArrowRight v-if="isImageDrawerOpen" />
          <ArrowLeft v-else />
        </el-icon>
      </div>
    </div>

    <!-- 危急值处理弹框 -->
    <DialogWjzcl ref="dialogWjzclRef" />

    <!-- 新增项目弹框 -->
    <DialogAddItem ref="dialogAddItemRef" @success="handleAddItemSuccess" />

    <!-- 选中项目换组复查弹框 -->
    <DialogRecheckItems ref="dialogRecheckItemsRef" @success="handleRecheckItemsSuccess" />

    <!---->
    <Teleport to="#ljz-tabs-right-slot">
      <div class="teleport-buttons-wrap">
        <ButtonsComp :btn-config="btnConfig">
          <template #right>
            <!-- 列控制按钮和弹窗 -->
            <el-popover :visible="showColumnPanel" placement="bottom-start" :width="280" trigger="click" :teleported="false" @hide="showColumnPanel = false">
              <template #reference>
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
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowLeft, ArrowRight, Rank } from "@element-plus/icons-vue";
// 移除Vue3DraggableResizable依赖，使用原生JavaScript拖拽
import ShowTable from "@/components/showTable/index.vue";
import ButtonsComp from "../../../ButtonsComp/ButtonsComp.vue";
import CommentInfo from "./CommentInfo_ljz.vue";
import ImageComp from "../ImageComp.vue";
import DragListComp from "../DragListComp.vue";
import DialogWjzcl from "./Dialog_ybjg_wjzcl.vue";
import DialogAddItem from "./Dialog_ybjg_addItem.vue";
import DialogRecheckItems from "./Dialog_ybjg_recheckItems.vue";
import {
  ybjy_ty_ybjg_tableList, //表格接口
  ybjy_ty_ybjg_picture, //查询图片list图片接口
  ybjy_ty_ybjg_deleteItem, //删除项目 点击删除按钮
  ybjy_ty_ybjg_save, //保存表格 点击保存按钮
  ybjy_ty_ybjg_saveSort, //保存顺序 点击上移/下移按钮
  //项目处理
  ybjy_ty_xmcl_itemRecheck, //选中项目复查
  ybjy_ty_xmcl_itemRecheckUndo, //选中项目取消复查
  ybjy_ty_xmcl_cancelAcceptItem, //选中项目取消核收
  ybjy_ty_xmcl_sampleRecheck, //整单复查
  ybjy_ty_xmcl_sampleRecheckUndo, //整单取消复查
  ybjy_ty_xmcl_bothRecheck, //整单双向重发
  ybjy_ty_xmcl_emptyItemRecheck, //空结果双向重发
  ybjy_ty_xmcl_deleteEmptyItem //删除空结果项目
} from "@/api/server/ybjy/ybjy_right_ljz";
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import { emitter } from "@/utils/eventEmitter.js";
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
  },
  groupType: {
    type: [String, Number],
    default: null
  }
});

const tableRef = ref();
const commentInfo = ref({});
const dialogWjzclRef = ref();
const dialogAddItemRef = ref();
const dialogRecheckItemsRef = ref();
const isImageDrawerOpen = ref(false);
const resultValueInputRefMap = ref({});

const isEditMode = ref(false);

// 编辑状态管理
const editingCellId = ref(null); // 当前正在编辑的行 ID
const originalValue = ref(null); // 编辑前的原始值

// 列控制数据的本地副本
const columnControlsLocal = ref([]);
const showColumnPanel = ref(false);

// 用计算属性响应式追踪 status
const isButtonDisabled = computed(() => {
  return props.sampleData?.status !== 1;
});

// 换组复查项目禁止勾选、编辑和项目处理
const isRecheckItem = (row) => row?.recheckFlag == 1;

// 换组复查项目置灰显示
const getRowStyle = ({ row }) => {
  if (isRecheckItem(row)) {
    return { color: "#999999", backgroundColor: "#f5f5f5" };
  }
  return {};
};

// 换组复查项目不可被选中
const isItemSelectable = (row) => !isRecheckItem(row);

// 项目处理下拉项，禁用时不渲染选项
const projectHandleItems = computed(() => {
  if (isButtonDisabled.value) {
    return [];
  }

  return [
    { label: "危急值处理", onClick: () => handleWjzcl() },
    { label: "选中项目复查", onClick: () => handleAction("选中项目复查") },
    { label: "选中项目换组复查", onClick: () => handleAction("选中项目换组复查") },
    { label: "选中项目取消复查", onClick: () => handleAction("选中项目取消复查") },
    { label: "选中项目取消核收", onClick: () => handleAction("选中项目取消核收") },
    { label: "整单复查", onClick: () => handleAction("整单复查") },
    { label: "整单取消复查", onClick: () => handleAction("整单取消复查") },
    { label: "整单双向重发", onClick: () => handleAction("整单双向重发") },
    { label: "空结果双向重发", onClick: () => handleAction("空结果双向重发") },
    { label: "删除空结果项目", onClick: () => handleAction("删除空结果项目") }
  ];
});

// 按钮配置
const btnConfig = computed(() => {
  const disabled = isButtonDisabled.value;

  return [
    {
      label: "新增项目",
      type: "primary",
      onClick: () => handleAction("新增项目"),
      disabled
    },
    ...(!isEditMode.value
      ? [
          {
            label: "编辑",
            type: "primary",
            onClick: () => handleAction("编辑"),
            disabled
          }
        ]
      : [
          {
            label: "保存",
            type: "primary",
            onClick: () => handleAction("保存"),
            disabled
          }
        ]),
    {
      label: "删除项目",
      type: "danger",
      plain: true,
      onClick: () => handleAction("删除项目"),
      disabled
    },
    // {
    //   label: "上移",
    //   plain: true,
    //   onClick: () => handleAction("上移"),
    //   disabled
    // },
    // {
    //   label: "下移",
    //   plain: true,
    //   onClick: () => handleAction("下移"),
    //   disabled
    // },
    {
      label: "项目处理",
      isDropdown: true,
      plain: true,
      type: "default",
      disabled,
      items: projectHandleItems.value
    }
  ];
});
// const btnConfig =  ref();

// 列控制配置
const columnControls = ref([
  { prop: "groupItemName", label: "组合项目", visible: true, minWidth: 120 },
  { prop: "itemName", label: "检测项目", visible: true, minWidth: 130 },
  { prop: "itemShortName", label: "简称", visible: true, width: 80 },
  { prop: "resultValue", label: "报告值", visible: true, minWidth: 120, showOverflowTooltip: false },
  { prop: "odValue", label: "OD值", visible: true, minWidth: 80, showOverflowTooltip: false },
  { prop: "resultStatus", label: "结果状态", visible: true, width: 80, showOverflowTooltip: false },
  { prop: "resultUnit", label: "结果单位", visible: true, width: 80 },
  { prop: "referenceRange", label: "参考范围", visible: true, minWidth: 80 },
  { prop: "originalValue", label: "原始值", visible: true, minWidth: 80 },
  { prop: "instrumentName", label: "检验仪器", visible: true, width: 80 },
  { prop: "historyResult", label: "历史结果", visible: true, minWidth: 80 },
  { prop: "criticalRange", label: "危急值范围", visible: true, minWidth: 100 },
  { prop: "resultDescription", label: "结果说明", visible: true, minWidth: 150 }
]);
const xmdyList = ref([]); //项目短语下拉list
// 当前是否为免疫组，控制 OD 值列显示
const isImmuneGroup = computed(() => props.groupId == 5);
// 根据显示配置生成可见列
const visibleColumns = computed(() => {
  return columnControlsLocal.value
    .filter((col) => col.visible && (col.prop != "odValue" || isImmuneGroup.value))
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

// 切换图像抽屉展开状态
const toggleImageDrawer = () => {
  isImageDrawerOpen.value = !isImageDrawerOpen.value;
};

// 表格数据API
const getTableListApi = async (params) => {
  if (!props.sampleData?.id) {
    return Promise.resolve({ code: 0, data: [] });
  }
  let res = await ybjy_ty_ybjg_tableList({
    sampleId: props.sampleData.id,
    testGroupId: props.groupId,
    ...params
  });
  return res;
};

// 根据当前行结果短语生成报告值自动补全建议
const getResultPhraseSuggestions = (queryString, cb, row) => {
  const phraseList = Array.isArray(row?.resultPhrase) ? row.resultPhrase : [];
  const keyword = queryString ? queryString.toLowerCase() : "";
  const list = phraseList.filter((item) => item && (!keyword || item.toLowerCase().includes(keyword))).map((item) => ({ value: item }));
  cb(list);
};

// 加载图片列表
const loadImageList = async () => {
  if (!props.sampleData?.id) {
    imageList.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_picture({
      sampleId: props.sampleData.id
    });

    if (res.code === 200 && res.data) {
      imageList.value = res.data.map((item, index) => ({
        id: index,
        name: item.itemName || item.itemShortName || `图片${index + 1}`,
        url: item.url,
        imageBase64: item.imageBase64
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
const tableClickRow = ref({});
//表格某行点击tableRowClick
const tableRowClick = (row) => {
  console.log("行点击事件:", row);
  // 表格点击选中数据
  tableClickRow.value = row;
};

/**
 * 表格行上移/下移
 * @param {string} direction - 'up' 上移, 'down' 下移
 */
const handleMoveRow = async (direction) => {
  if (!tableClickRow.value?.id) {
    ElMessage.warning(`请先选择要${direction == "up" ? "上移" : "下移"}的项目`);
    return;
  }

  // 获取表格当前数据
  const tableData = tableRef.value?.tableData || [];

  if (tableData.length === 0) {
    ElMessage.warning("表格暂无数据");
    return;
  }

  // 找到选中行的索引
  const currentIndex = tableData.findIndex((item) => item.id === tableClickRow.value.id);

  if (currentIndex === -1) {
    ElMessage.warning("未找到选中的行");
    return;
  }

  // 计算目标索引
  const targetIndex = direction == "up" ? currentIndex - 1 : currentIndex + 1;

  // 边界检查
  if (targetIndex < 0) {
    ElMessage.warning("已经是第一行，无法上移");
    return;
  }
  if (targetIndex >= tableData.length) {
    ElMessage.warning("已经是最后一行，无法下移");
    return;
  }

  // 交换位置
  [tableData[currentIndex], tableData[targetIndex]] = [tableData[targetIndex], tableData[currentIndex]];

  // 更新表格数据（触发视图更新）
  tableRef.value.tableData = [...tableData];

  // 更新选中行的引用（保持选中状态）
  tableClickRow.value = tableData[targetIndex];

  try {
    // 保存整个列表的新顺序，入参与普通保存接口保持一致
    const savePayload = tableData.map((item, index) => ({
      ...item,
      tsort: index + 1
    }));
    const res = await ybjy_ty_ybjg_saveSort(savePayload);
    if (res.code == 200) {
      ElMessage.success(`${direction == "up" ? "上移" : "下移"}成功`);
    }
  } catch (error) {
    console.error(`${direction == "up" ? "上移" : "下移"}失败:`, error);
  }
};

// 清理旧的拖拽处理代码

// 移除不再需要的 handleColumnCommand 函数

// 按钮操作
const handleAction = (action) => {
  const selectedRows = (tableRef.value?.elTableRef?.getSelectionRows?.() || []).filter((row) => !isRecheckItem(row));

  switch (action) {
    case "新增项目":
      dialogAddItemRef.value?.open(props.sampleData, props.groupId);
      break;
    case "保存":
      handleSave();
      break;
    case "编辑":
      isEditMode.value = true;
      break;
    case "删除项目":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要删除的项目");
        return;
      }
      handleDeleteItem(selectedRows);
      break;
    case "上移":
      handleMoveRow("up");
      break;
    case "下移":
      handleMoveRow("down");
      break;
    case "选中项目复查":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要复查的项目");
        return;
      }
      handleItemRecheck(selectedRows.map((row) => row.id));
      break;
    case "选中项目换组复查":
      if (selectedRows.length == 0) {
        ElMessage.warning("请先选择要换组复查的项目");
        return;
      }
      dialogRecheckItemsRef.value?.open(props.sampleData?.id, selectedRows.map((row) => row.id));
      break;
    case "选中项目取消复查":
      if (selectedRows.length === 0) {
        ElMessage.warning("请先选择要取消复查的项目");
        return;
      }
      handleItemRecheckUndo(selectedRows.map((row) => row.id));
      break;
    case "选中项目取消核收":
      if (selectedRows.length == 0) {
        ElMessage.warning("请先选择要取消核收的项目");
        return;
      }
      handleCancelAcceptItem(selectedRows.map((row) => row.id));
      break;
    case "整单复查":
      handleSampleRecheck(props.sampleData?.id);
      break;
    case "整单取消复查":
      handleSampleRecheckUndo(props.sampleData?.id);
      break;
    case "整单双向重发":
      handleBothRecheck(props.sampleData?.id);
      break;
    case "空结果双向重发":
      handleEmptyItemRecheck(props.sampleData?.id);
      break;
    case "删除空结果项目":
      handleDeleteEmptyItem(props.sampleData?.id);
      break;
    default:
      ElMessage.info(`执行操作: ${action}`);
  }
};

// 危急值处理
const handleWjzcl = () => {
  // 传入当前报告ID，保证弹窗内危急值列表按当前样本过滤
  dialogWjzclRef.value?.open(props.groupId, props.groupType, [], props.sampleData?.id);
};

// 选中项目复查
const handleItemRecheck = async (ids) => {
  try {
    // 二次确认
    await ElMessageBox.confirm('是否将选择项目进行复查？复查后样本列表将显示 "复" 标识', "选中项目复查", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_itemRecheck({ ids });
    if (res.code === 200) {
      ElMessage.success("选中项目复查成功");
      tableRef.value?.getList({}, true);
      emitter.emit("onRefreshLeftTable");
    } else {
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("选中项目复查失败:", error);
  }
};

// 选中项目取消复查
const handleItemRecheckUndo = async (ids) => {
  try {
    // 二次确认
    await ElMessageBox.confirm("是否将选择项目取消复查？取消后，若所有子项都没有复查，将改变样本列表显示状态", "选中项目取消复查", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_itemRecheckUndo({ ids });
    if (res.code === 200) {
      ElMessage.success("取消复查成功");
      tableRef.value?.getList({}, true);
      emitter.emit("onRefreshLeftTable");
    } else {
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("取消复查失败:", error);
  }
};

// 选中项目取消核收
const handleCancelAcceptItem = async (itemIds) => {
  try {
    // 二次确认
    await ElMessageBox.confirm("是否将选择项目取消核收？取消后，项目将返回未核收状态", "选中项目取消核收", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_cancelAcceptItem({
      reportId: props.sampleData?.id,
      itemIds
    });
    if (res.code == 0 || res.code == 200) {
      ElMessage.success("选中项目取消核收成功");
      await tableRef.value?.getList({}, true);
      emitter.emit("onRefreshLeftTable");
    }
  } catch (error) {
    if (error == "cancel") {
      // 用户取消操作
      return;
    }
    console.error("选中项目取消核收失败:", error);
  }
};

// 整单复查
const handleSampleRecheck = async (sampleId) => {
  if (!sampleId) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    // 二次确认
    await ElMessageBox.confirm('是否将整单进行复查？复查后样本列表将显示 "复" 标识', "整单复查", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_sampleRecheck({ sampleId });
    if (res.code === 200) {
      ElMessage.success("整单复查成功");
      tableRef.value?.getList({}, true);
      emitter.emit("onRefreshLeftTable");
    } else {
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("整单复查失败:", error);
  }
};

// 整单取消复查
const handleSampleRecheckUndo = async (sampleId) => {
  if (!sampleId) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    // 二次确认
    await ElMessageBox.confirm("是否将整单取消复查？取消后，若所有子项都没有复查，将改变样本列表显示状态", "整单取消复查", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_sampleRecheckUndo({ sampleId });
    if (res.code === 200) {
      ElMessage.success("取消整单复查成功");
      tableRef.value?.getList({}, true);
      emitter.emit("onRefreshLeftTable");
    } else {
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("取消整单复查失败:", error);
  }
};

// 整单双向重发
const handleBothRecheck = async (sampleId) => {
  if (!sampleId) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_bothRecheck({ sampleId });
    if (res.code === 200) {
      ElMessage.success("整单双向重发成功");
      tableRef.value?.getList({}, true);
    } else {
    }
  } catch (error) {
    console.error("整单双向重发失败:", error);
  }
};

// 空结果双向重发
const handleEmptyItemRecheck = async (sampleId) => {
  if (!sampleId) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const res = await ybjy_ty_xmcl_emptyItemRecheck({ sampleId });
    if (res.code === 200) {
      ElMessage.success("空结果双向重发成功");
      tableRef.value?.getList({}, true);
    } else {
    }
  } catch (error) {
    console.error("空结果双向重发失败:", error);
  }
};

// 删除空结果项目
const handleDeleteEmptyItem = async (sampleId) => {
  if (!sampleId) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    // 二次确认
    await ElMessageBox.confirm("确定要删除所有空结果项目吗？此操作不可恢复", "删除空结果项目", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await ybjy_ty_xmcl_deleteEmptyItem({ sampleId });
    if (res.code === 200) {
      ElMessage.success("删除空结果项目成功");
      tableRef.value?.getList({}, true);
    } else {
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("删除空结果项目失败:", error);
  }
};

// 保存表格数据
const handleSave = async () => {
  try {
    // 获取表格所有数据
    const tableData = (tableRef.value?.tableData || []).filter((row) => !isRecheckItem(row));

    if (tableData.length === 0) {
      ElMessage.warning("暂无数据需要保存");
      return;
    }

    const res = await ybjy_ty_ybjg_save(tableData);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      isEditMode.value = false;
      // 刷新表格
      if (tableRef.value?.getList) {
        await tableRef.value.getList({}, true);
        emitter.emit("onRefreshLeftTable");
      }
    } else {
    }
  } catch (error) {
    console.error("保存失败:", error);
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
        await tableRef.value.getList({}, true);
        emitter.emit("onRefreshLeftTable");
      }
    } else {
    }
  } catch (error) {
    console.error("删除失败:", error);
  }
};

// 新增项目成功回调 - 刷新表格
const handleAddItemSuccess = async () => {
  // 刷新表格
  if (tableRef.value?.getList) {
    await tableRef.value.getList({}, true);
    emitter.emit("onRefreshLeftTable");
  }
  // 刷新图片
  loadImageList();
};

// 换组复查成功回调 - 刷新表格和左侧样本列表
const handleRecheckItemsSuccess = async () => {
  if (tableRef.value?.getList) {
    await tableRef.value.getList({}, true);
    emitter.emit("onRefreshLeftTable");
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

/**
 * 报告值回车后切换到下一行报告值
 */
const handleResultValueEnter = async (row) => {
  const tableData = tableRef.value?.tableData || [];
  const currentIndex = tableData.findIndex((item) => item.id == row.id);
  if (currentIndex == -1) {
    return;
  }

  const nextRow = tableData[currentIndex + 1];
  if (!nextRow) {
    return;
  }

  tableRef.value?.elTableRef?.setCurrentRow?.(nextRow);
  tableClickRow.value = nextRow;
  await nextTick();
  resultValueInputRefMap.value[nextRow.id]?.focus?.();
};

// ========== 单元格编辑功能 ==========
/**
 * 点击单元格进入编辑模式
 */
const handleCellClick = (row) => {
  // 如果已经在编辑状态，不重复触发
  if (editingCellId.value === row.id) {
    return;
  }

  editingCellId.value = row.id;
  originalValue.value = row.resultValue;
};

/**
 * 取消编辑（Esc 键）
 */
const handleCellCancel = (row) => {
  // 恢复原始值
  row.resultValue = originalValue.value;
  // 退出编辑模式
  editingCellId.value = null;
  originalValue.value = null;
};

/**
 * 失焦保存单元格数据
 */
const handleCellBlur = async (row) => {
  // 如果值没有变化，直接退出编辑模式
  if (row.resultValue == originalValue.value) {
    editingCellId.value = null;
    originalValue.value = null;
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_save([row]);
    if (res.code == 200) {
      ElMessage.success("保存成功");
      originalValue.value = row.resultValue;
      if (tableRef.value?.getList) {
        await tableRef.value.getList({}, true);
        emitter.emit("onRefreshLeftTable");
      }
      editingCellId.value = null;
      originalValue.value = null;
      return;
    }

    row.resultValue = originalValue.value;
    ElMessage.error(res.message || "保存失败");
  } catch (error) {
    row.resultValue = originalValue.value;
    console.error("保存失败:", error);
  }

  editingCellId.value = null;
  originalValue.value = null;
};

// 立即初始化列控制数据
const initColumnControls = () => {
  columnControlsLocal.value = columnControls.value.map((item) => ({
    ...item,
    visible: item.prop == "odValue" ? isImmuneGroup.value : item.visible
  }));
};

watch(
  () => props.groupId,
  () => {
    const odValueColumn = columnControlsLocal.value.find((item) => item.prop == "odValue");
    if (odValueColumn) {
      odValueColumn.visible = isImmuneGroup.value;
    }
  }
);

// 监听 sampleData 变化，刷新数据
watch(
  () => props.showGraphInfo,
  (newVal) => {
    isImageDrawerOpen.value = false;
  },
  { immediate: true }
);

watch(
  () => props.sampleData,
  (newVal) => {
    console.log(newVal, "newValnewValnewValnewVal");

    if (newVal?.id) {
      isEditMode.value = false;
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
  if (props.sampleData?.id) {
    // 刷新表格
    if (tableRef.value?.getList) {
      tableRef.value.getList({}, true);
    }
    // 刷新图片
    loadImageList();
  }
};

defineExpose({
  tableRef,
  refreshData,
  loadImageList
});
</script>

<style scoped lang="scss">
// 全局 popover 样式优化（保留部分深度选择器样式）
:deep(.el-popper) {
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

// 危急值输入框样式 - 红色文本
.warning-input {
  :deep(.el-input__wrapper) {
    .el-input__inner {
      color: #d54941 !important;
    }
  }
}
.blue-input {
  :deep(.el-input__wrapper) {
    .el-input__inner {
      color: #3562ec !important;
    }
  }
}

.tab-ybjg-layout {
  position: relative;
}

.comment-info-panel {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 20;
}

.teleport-buttons-wrap {
  height: 40px;
}

.teleport-buttons-wrap :deep(.buttons-comp) {
  height: 100%;
  border-bottom: 0;
}

.image-drawer {
  position: absolute;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: 32px;
  flex-shrink: 0;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
  z-index: 20;
  transition:
    width 0.24s ease,
    background-color 0.24s ease;
}

.image-drawer-open {
  width: 332px;
}

.image-drawer-close {
  width: 32px;
  height: 32px;
  top: 50%;
  bottom: auto;
  transform: translateY(-50%);
  background: transparent;
  box-shadow: none;
  border: 0;
  overflow: visible;
}

.image-drawer-toggle {
  width: 24px;
  height: 24px;
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #f8fafc;
  flex-shrink: 0;
  border: 1px solid #e5e6eb;
  border-radius: 999px;
  box-sizing: border-box;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
}

.image-drawer-toggle-icon {
  width: 24px;
  height: 24px;
  color: #3562ec;
  font-size: 16px;
}

.image-drawer-panel {
  width: 300px;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

// 单元格编辑样式
.cursor-pointer {
  // transition: all 0.2s ease;
  // border-radius: 4px;
  // margin: -2px;

  // &:hover {
  //   background-color: #f5f7fa;
  // }

  // &:active {
  //   background-color: #e8ecf1;
  // }
}
</style>
