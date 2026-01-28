<template>
  <div class="tab-ybjg-container h-full flex overflow-hidden">
    <!-- 左侧：主内容区域 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部：按钮群 -->
      <div class="flex-shrink-0 py-[8px]">
        <ButtonsComp :btn-config="btnConfig">
          <template #right>
            <!-- 列控制按钮和弹窗 -->
            <el-popover ref="popoverRef" :visible="showColumnPanel" placement="bottom-start" :width="280" trigger="click" :teleported="false" @hide="showColumnPanel = false">
              <template #reference>
                <!-- <el-button type="primary" size="small" @click="toggleColumnPanel">显示列</el-button> -->
                <div class=" border border-[#e5e6eb] rounded-md cursor-pointer border-solid w-[32px] h-[32px] flex items-center justify-center" @click="toggleColumnPanel">
                  <img src="@/assets/image/ybcl_view/icons/列表排序.svg" alt="" class="w-[12px] h-[12px]" />
                </div>
              </template>

              <!-- 列控制面板内容 -->
              <div class="column-control-content">
                <div class="text-xs text-gray-500 mb-2">拖拽排序，勾选显示/隐藏</div>

                <!-- 使用拖拽组件 -->
                <DragListComp :list="columnControlsLocal" key-field="prop" @change="handleColumnOrderChange">
                  <template #default="{ item: element }">
                    <div class="column-content">
                      <div class="drag-handle">
                        <el-icon class="text-gray-400">
                          <Rank />
                        </el-icon>
                      </div>
                      <el-checkbox v-model="element.visible" size="small" @click.stop @change="onColumnVisibilityChange" />
                      <span class="column-label">{{ element.label }}</span>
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
        <ShowTable ref="tableRef" :columns="visibleColumns" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false">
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
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown, ArrowUp, Minus, Rank } from "@element-plus/icons-vue";
// 移除Vue3DraggableResizable依赖，使用原生JavaScript拖拽
import ShowTable from "@/components/showTable/index.vue";
import ButtonsComp from "../../../ButtonsComp/ButtonsComp.vue";
import CommentInfo from "./CommentInfo_ljz.vue";
import ImageComp from "../ImageComp.vue";
import DragListComp from "../DragListComp.vue";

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
  }
});

const tableRef = ref();
const commentInfo = ref({});
const popoverRef = ref();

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
      { label: "批量操作", onClick: () => ElMessage("批量操作") },
      { label: "导出数据", onClick: () => ElMessage("导出数据") },
      { label: "打印报告", onClick: () => ElMessage("打印报告") }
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

// Mock 图片数据
const imageList = ref([
  {
    id: "1",
    name: "RBC",
    url: "https://via.placeholder.com/400x300/e74c3c/ffffff?text=RBC"
  },
  {
    id: "2",
    name: "PLT",
    url: "https://via.placeholder.com/400x300/3498db/ffffff?text=PLT"
  },
  {
    id: "3",
    name: "DIFFSCAT",
    url: "https://via.placeholder.com/400x300/9b59b6/ffffff?text=DIFFSCAT"
  },
  {
    id: "4",
    name: "WNB",
    url: "https://via.placeholder.com/400x300/2ecc71/ffffff?text=WNB"
  }
]);

// 表格数据API
const getTableListApi = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          sequence: 1,
          groupName: "肝功能测试",
          testItem: "钙",
          abbreviation: "Ca",
          reportValue: "4.52",
          resultStatus: "normal",
          unit: "mmol/L",
          referenceRange: "2.2-2.7",
          originalValue: "4.52",
          instrument: "自动分析仪",
          testHistory: "上次: 4.48",
          riskRange: "<1.8 或 >3.2",
          resultDescription: "正常范围内"
        },
        {
          sequence: 2,
          groupName: "肝功能测试",
          testItem: "钾",
          abbreviation: "K",
          reportValue: "20",
          resultStatus: "up",
          unit: "mmol/L",
          referenceRange: "3.5-5.1",
          originalValue: "20.0",
          instrument: "自动分析仪",
          testHistory: "上次: 4.2",
          riskRange: "<2.8 或 >6.2",
          resultDescription: "偏高，需注意"
        },
        {
          sequence: 3,
          groupName: "肝功能测试",
          testItem: "钠",
          abbreviation: "Na",
          reportValue: "4.52",
          resultStatus: "down",
          unit: "mmol/L",
          referenceRange: "135-145",
          originalValue: "4.52",
          instrument: "自动分析仪",
          testHistory: "上次: 140",
          riskRange: "<125 或 >155",
          resultDescription: "偏低，建议复查"
        },
        {
          sequence: 4,
          groupName: "肝功能测试",
          testItem: "钙",
          abbreviation: "Ca",
          reportValue: "4.52",
          resultStatus: "normal",
          unit: "mmol/L",
          referenceRange: "2.2-2.7",
          originalValue: "4.52",
          instrument: "自动分析仪",
          testHistory: "上次: 4.50",
          riskRange: "<1.8 或 >3.2",
          resultDescription: "正常范围内"
        },
        {
          sequence: 5,
          groupName: "肝功能测试",
          testItem: "天门冬氨酸基基转移酶",
          abbreviation: "AST",
          reportValue: "4.52",
          resultStatus: "normal",
          unit: "U/L",
          referenceRange: "0-40",
          originalValue: "4.52",
          instrument: "生化分析仪",
          testHistory: "上次: 35",
          riskRange: ">200",
          resultDescription: "肝功能正常"
        }
      ];

      // 根据列控制顺序重新排列数据
      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 300);
  });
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
  ElMessage.info(`执行操作: ${action}`);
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
  console.log("初始化列控制数据:", columnControlsLocal.value);
};

// 组件挂载时初始化
onMounted(() => {
  // 立即初始化列控制数据
  initColumnControls();

  // 延迟初始化表格数据
  nextTick(() => {
    setTimeout(() => {
      if (tableRef.value?.getList) {
        tableRef.value.getList({}, true);
      }
    }, 100);
  });
});
</script>

<style scoped lang="scss">
.tab-ybjg-container {
  // 旧的样式保留但可能不再使用
  .column-control-panel {
    position: absolute;
    top: 100%;
    right: 0;
    width: 250px;
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  // 列控制内容样式
  .column-control-content {
    .column-content {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 4px;

      .drag-handle {
        cursor: grab;
        display: flex;
        align-items: center;

        &:active {
          cursor: grabbing;
        }
      }

      .column-label {
        flex: 1;
        font-size: 14px;
        font-weight: 500;
      }
    }
  }
}

// 全局popover样式优化
:deep(.el-popper) {
  .el-popper__arrow {
    display: block;
  }

  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}
</style>
