<template>
  <div class="h-full flex flex-1 overflow-hidden">
    <!-- 左边区域 -->
    <div class="flex flex-col overflow-hidden w-[200px] left_border">
      <div class="text-[14px] text-[#1A1A1A] font-semibold p-3">检验仪器-项目</div>
      <el-select v-model="groupId" placeholder="请选择检验组" class="p-3" clearable>
        <el-option v-for="(item, index) in jyzList" :key="index" :label="item.tname" :value="item.id" />
      </el-select>
      <ProjectTree ref="projectTreeRef" :tree-data="treeData" :current-key="currentTreeKey"
        @node-click="handleTreeNodeClick" />
    </div>
    <!-- 右侧区域 -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- 查询条件 -->
      <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
        <div class="flex">
          <!-- 查询 -->
          <!-- <el-button type="primary">查询</el-button> -->
          <!-- 重置 -->
          <!-- <el-button plain @click="resetQuery">重置</el-button> -->
          <!-- 打印 -->
          <el-button :loading="isPrinting" :disabled="isPrinting" @click="handlePrint">
            <img :src="dayinIcon" class="w-4 h-4 mr-1" alt="" />
            打印
          </el-button>
        </div>
      </div>
      <!-- 主要内容 -->
      <div class="content flex flex-1 flex-col overflow-hidden">
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" :lazy="false" />
          </el-tabs>
        </div>
        <div class="flex flex-1 flex-col overflow-hidden">
          <keep-alive>
            <component class="flex-1" ref="comRef" :is="compMap[activeTab]" :selected-item="selectedItem" />
          </keep-alive>
        </div>
      </div>
    </div>

    <!-- TemplatePrint 组件 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import dayinIcon from "@/assets/image/dayin.png";
import ProjectTree from "./components/projectTree.vue";
import Zkxx from "./components/zkxx/index.vue";
import Py from "./components/py.vue";
import Tj from "./components/tj.vue";
import {
  getInstrumentItemList, //查询小组-仪器-项目
  getMonthlyLjGraphic, //L-J图数据查询
  getMonthlyZScoreGraphic, //Z分数图数据查询
  getMonthlyQualitativeGraphic, //定性图查询
  getCompareInfoListByBatch, //对比信息-按批次查询列数据
  getCompareInfoDelete, //动态tabs批次-删除
  getCompareInfoSave, //动态tabs批次-编辑保存
} from "@/api/server/zk/yzk_dnd.js";
import {
  getCurrentUserCheckGroup, //获取当前用户检验组
} from "@/api/server/zk/rjk.js";
import { useTemplatePrint } from '@/hooks/useTemplatePrint';
import DialogTemplatePrint from '@/components/templatePrint/index.vue';
import { saveZkCharts } from "@/api/server/print"
import { QC_CHART_TEMPLATE_IDS, isQcChartBatchIdRequired } from "@/views/zk/chartPrintConfig.js";
// 获取当月第一天和最后一天
const getMonthRange = (date = new Date()) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const formatDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return [formatDate(firstDay), formatDate(lastDay)];
};

// 初始化 TemplatePrint hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();
const groupId = ref('')
const treeData = ref([])
// 选中的项目（树的最后一层）
const selectedItem = ref(null)
// 树组件引用
const projectTreeRef = ref(null)
const currentTreeKey = ref(null)

//获取树数据
const getTreeData = async () => {
  if (!groupId.value) {
    treeData.value = [];
    return;
  }
  try {
    const res = await getInstrumentItemList({ id: groupId.value });
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 转换接口数据为树结构
      treeData.value = transformTreeData(res.data);
    } else {
      // 无数据时使用mock数据
      treeData.value = []
    }
  } catch (error) {
    console.error('获取树数据失败:', error);
    // 接口失败时使用mock数据
    treeData.value = []
  }
};


// 转换接口数据为树结构
const transformTreeData = (data) => {
  return data.map(group => ({
    id: `g_${group.testGroupId}`,
    label: group.testGroupName,
    type: 'group',
    children: (group.instrumentList || []).map(instrument => ({
      id: `i_${instrument.instrumentId}`,
      label: instrument.instrumentName,
      type: 'instrument',
      instrumentId: instrument.instrumentId,
      children: (instrument.itemList || []).map(item => ({
        id: `it_${instrument.instrumentId}_${item.itemId}`,
        label: item.itemName,
        type: 'item',
        itemId: item.itemId,
        instrumentId: item.instrumentId,
        itemCode: item.itemCode
      }))
    }))
  }));
};

// 监听检验组变化
watch(groupId, (newVal) => {
  selectedItem.value = null; // 清空选中项目
  getTreeData();
});

// 监听树数据变化，默认选中第一个项目
watch(treeData, (newVal) => {
  if (newVal && newVal.length > 0) {
    // 找到第一个项目节点
    const firstItem = findFirstItem(newVal);
    if (firstItem) {
      selectedItem.value = {
        instrumentId: firstItem.instrumentId,
        itemId: firstItem.itemId,
        itemName: firstItem.label,
        itemCode: firstItem.itemCode
      };
      // 设置树的选中样式
      setTimeout(() => {
        currentTreeKey.value = firstItem.id;
        projectTreeRef.value?.setCurrentKey(firstItem.id);
      }, 100);
    }
  }
}, { immediate: true });

// 查找第一个项目节点
const findFirstItem = (nodes) => {
  for (const node of nodes) {
    if (node.type === 'item') {
      return node;
    }
    if (node.children && node.children.length > 0) {
      const found = findFirstItem(node.children);
      if (found) return found;
    }
  }
  return null;
};

//获取检验组下拉数据
const jyzList = ref([])
const getjyzList = () => {
  getCurrentUserCheckGroup({ spcialtyType: 1 }).then(res => {
    if (res.code === 200) {
      jyzList.value = res.data || []
      if (jyzList.value.length) {
        groupId.value = jyzList.value[0].id
      }
    }
  })
};

const handleTreeNodeClick = (data, node) => {
  // 只有点击最后一层（项目）才触发查询
  if (data.type === 'item') {
    currentTreeKey.value = data.id;
    selectedItem.value = {
      instrumentId: data.instrumentId,
      itemId: data.itemId,
      itemName: data.label,
      itemCode: data.itemCode
    };
  } else {
    // 点击非叶子节点时，不允许其成为选中高亮，恢复为最近一次选中的叶子
    if (currentTreeKey.value) {
      setTimeout(() => {
        projectTreeRef.value?.setCurrentKey(currentTreeKey.value);
      }, 0);
    }
  }
  // 上两层只做展开和收起效果，不触发查询
};
const activeTab = ref("Zkxx");
const comRef = ref('Zkxx');
const compMap = { Zkxx, Py, Tj };
const tabs = ref([
  { label: "质控信息", name: "Zkxx" },
  { label: "评语", name: "Py" },
  { label: "统计", name: "Tj" }
]);

//重置
const resetQuery = () => {
  groupId.value = '';
}

const isPrinting = ref(false);
const isEmptyBatchId = (batchId) => batchId === undefined || batchId === null || batchId === '';

// 打印功能 - 每张图单独保存并依次调用浏览器打印
const handlePrint = async () => {
  if (activeTab.value !== 'Zkxx' || !comRef.value) {
    ElMessage.warning('请先选择质控信息查看图表');
    return;
  }

  const chartItems = comRef.value.getCurrentChartImages?.();
  if (!chartItems?.length) {
    ElMessage.warning('当前没有可打印的图表');
    return;
  }

  const missingTemplateIndex = chartItems.findIndex(({ chartType }) => !QC_CHART_TEMPLATE_IDS[chartType]);
  if (missingTemplateIndex !== -1) {
    ElMessage.warning(`第 ${missingTemplateIndex + 1} 张图表未配置打印模板，无法打印`);
    return;
  }

  const missingBatchIdIndex = chartItems.findIndex(({ chartType, batchId }) => (
    isQcChartBatchIdRequired(chartType) && isEmptyBatchId(batchId)
  ));
  if (missingBatchIdIndex !== -1) {
    ElMessage.warning(`第 ${missingBatchIdIndex + 1} 张图表缺少对应批号，无法打印`);
    return;
  }

  const selectedLeftRows = comRef.value.selectedLeftRows || [];
  const batchIds = selectedLeftRows.map(row => row.batchId).filter(id => id !== undefined && id !== null && id !== '');
  if (!batchIds.length) {
    ElMessage.warning('请先选择要打印的质控物');
    return;
  }

  const [startTime = '', endTime = ''] = comRef.value.dateRange || [];
  let completedCount = 0;
  isPrinting.value = true;

  try {
    for (const { chartImage, batchId, chartType } of chartItems) {
      const requestBatchId = isEmptyBatchId(batchId) ? null : batchId;
      const res = await saveZkCharts({
        startTime,
        endTime,
        batchId: requestBatchId,
        batchIds,
        instrumentId: selectedItem.value.instrumentId,
        itemId: selectedItem.value.itemId,
        chartImage
      });

      if (res?.code !== 200) {
        throw new Error(res?.msg || res?.message || `第 ${completedCount + 1} 张图表保存失败`);
      }

      await openTemplatePrint({
        rowData: { id: selectedItem.value?.itemId || 'chart_print' },
        searchParams: {
          startTime,
          endTime,
          batchId: requestBatchId,
          batchIds: batchIds.join(','),
          instrumentId: selectedItem.value.instrumentId,
          itemId: selectedItem.value.itemId
        },
        templateId: QC_CHART_TEMPLATE_IDS[chartType],
        model: 'print',
        silent: true,
        silentAction: 'print',
        uploadPrintRecord: false
      });

      completedCount += 1;
    }

    ElMessage.success(`已完成 ${completedCount} 张图表打印`);
  } catch (error) {
    console.error('逐图打印失败:', error);
    ElMessage.error(`打印中断，已完成 ${completedCount}/${chartItems.length} 张：${error?.message || '请重试'}`);
  } finally {
    isPrinting.value = false;
  }
};

onMounted(() => {
  getjyzList();
});
</script>
<style lang="scss" scoped>
.left_border {
  border-right: 1px solid var(--Gray-Gray3-, #e7e7e7);
}

.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}

:deep(.content .el-tabs__nav) {
  padding: 0px 12px;
}

:deep(.content .el-tabs__header) {
  margin-bottom: 0px !important;
}
</style>
