<template>
  <div class="h-full flex overflow-hidden p-[12px]">
    <!-- 左侧：主内容区域 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部：按钮群 -->
      <div class="flex-shrink-0 py-[8px]">
        <ButtonsComp :btn-config="btnConfig">
        </ButtonsComp>
      </div>
      <!-- 中间：表格 -->
      <div class="flex-1 overflow-hidden pb-0">
        <ShowTable ref="tableRef" :columns="columnControls" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false" :is-show-selection="true" @handleCurrentChange="tableRowClick">
          <!-- 报告值列自定义 - 点击编辑 -->
          <template #resultValue="{ row }">
            <div @click="handleCellClick(row)">
              <!-- 编辑模式 -->
              <el-input v-model="row.resultValue" class="w-full" autofocus @keyup.esc="handleCellCancel(row)" @click.stop />
              <!-- v-if="editingCellId === row.id"  -->
              <!-- @blur="handleCellBlur(row)" -->
              <!-- @keyup.enter="handleCellBlur(row)" -->
              <!-- 显示模式 -->
              <!-- <span v-else>{{ row.resultValue }}</span> -->
            </div>
          </template>
          <!-- 结果状态列自定义 -->
          <template #resultStatus="{ row }">
            <!-- <div class="flex items-center gap-1">
              <el-icon :class="['text-sm', row.resultStatus === 'up' ? 'text-red-500' : row.resultStatus === 'down' ? 'text-blue-500' : 'text-gray-400']">
                <ArrowUp v-if="row.resultStatus === 'up'" />
                <ArrowDown v-if="row.resultStatus === 'down'" />
                <Minus v-if="row.resultStatus === 'normal'" />
              </el-icon>
            </div> -->
            <div>{{ row.resultStatus }}</div>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 右侧：图片组件 -->
    <div v-if="showGraphInfo" class="w-[300px] ml-2 h-full overflow-hidden">
      <ImageComp :image-list="imageList" />
    </div>

    <!-- 新增项目弹框 -->
    <DialogAddItem ref="dialogAddItemRef" @success="handleAddItemSuccess" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown, ArrowUp, Minus, Rank } from "@element-plus/icons-vue";
// 移除Vue3DraggableResizable依赖，使用原生JavaScript拖拽
import ShowTable from "@/components/showTable/index.vue";
import ButtonsComp from "../../../ButtonsComp/ButtonsComp.vue";
import ImageComp from "../ImageComp.vue";
import DialogAddItem from "./Dialog_ybjg_addItem.vue";
import {
 ybjg_list,//一般结果列表
 ybjg_save,//一般结果保存
 ybjg_delete,//一般结果删除
 ybjg_unsetList,//一般结果-查询未添加项目
 ybjg_add,//一般结果-新增项目
} from "@/api/server/ybjy/ybjy_right_wsw";
import {
 ybjy_ty_ybjg_picture,//图片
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
// 列控制配置
const columnControls = ref([
  { prop: "groupItemName", label: "组合项目", visible: true, minWidth: 120 },
  { prop: "itemName", label: "检验项目", visible: true, minWidth: 100 },
  { prop: "itemShortName", label: "简称", visible: true, width: 80 },
  { prop: "resultValue", label: "报告值", visible: true, minWidth: 100, showOverflowTooltip: false },
  { prop: "instrumentName", label: "检验仪器", visible: true, width: 100 },
  { prop: "resultDescription", label: "结果说明", visible: false, minWidth: 150 }
]);

const tableRef = ref();
const dialogAddItemRef = ref();

// 编辑状态管理
const editingCellId = ref(null); // 当前正在编辑的行 ID
const originalValue = ref(null); // 编辑前的原始值

// 列控制数据的本地副本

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
]);

// 图片数据
const imageList = ref([]);

// 表格数据API
const getTableListApi = async (params) => {
  if (!props.sampleData?.id) {
    return Promise.resolve({ code: 0, data: [] });
  }
  let res = await ybjg_list({
    sampleId: props.sampleData.id,
    ...params
  });
  return res;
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
        url: item.url
      }));
    }
  } catch (error) {
    console.error("加载图片失败:", error);
    imageList.value = [];
  }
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
const handleMoveRow = (direction) => {
  if (!tableClickRow.value?.id) {
    ElMessage.warning(`请先选择要${direction === "up" ? "上移" : "下移"}的项目`);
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
  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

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

  ElMessage.success(`${direction === "up" ? "上移" : "下移"}成功`);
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
      handleMoveRow("up");
      break;
    case "下移":
      handleMoveRow("down");
      break;
    default:
      ElMessage.info(`执行操作: ${action}`);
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

    const res = await ybjg_save(tableData);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      // 刷新表格
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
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
    const res = await ybjg_delete({ ids });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      // 刷新表格
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    } else {
    }
  } catch (error) {
    console.error("删除失败:", error);
  }
};

// 新增项目成功回调 - 刷新表格
const handleAddItemSuccess = () => {
  // 刷新表格
  if (tableRef.value?.getList) {
    tableRef.value.getList({}, true);
  }
  // 刷新图片
  loadImageList();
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
  if (row.resultValue === originalValue.value) {
    editingCellId.value = null;
    originalValue.value = null;
    return;
  }

  try {
    // 调用保存接口（保存单行数据）
    const res = await ybjy_ty_ybjg_save([row]);

    if (res.code === 200) {
      ElMessage.success("保存成功");
      // 退出编辑模式
      editingCellId.value = null;
      originalValue.value = null;
      // 刷新表格以获取最新数据
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    } else {
      // 保存失败，恢复原始值
      row.resultValue = originalValue.value;
      editingCellId.value = null;
      originalValue.value = null;
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    // 保存失败，恢复原始值
    row.resultValue = originalValue.value;
    editingCellId.value = null;
    originalValue.value = null;
    console.error("保存失败:", error);
  }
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
