<template>
  <div class="rjk flex flex-col flex-1 h-full overflow-hidden">
    <!-- 查询条件 -->
    <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
      <div class="flex">
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">检验组</span>
          <el-select v-model="queryForm.jyz" placeholder="请选择" class="w-[180px]" clearable>
            <el-option label="选项1" value="1" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">质控日期</span>
          <el-date-picker v-model="queryForm.rq" type="date" placeholder="请选择日期" class="w-[180px]" format="YYYY/MM/DD" value-format="YYYY-MM-DD" />
        </div>
        <!-- 查询 -->
        <el-button type="primary">查询</el-button>
        <!-- 重置 -->
        <el-button plain @click="resetQuery">重置</el-button>
      </div>
    </div>
    <!-- 卡片区域 -->
    <div class="card-container flex gap-4 p-3">
      <div 
        v-for="(item, index) in cardData" 
        :key="index" 
        class="stat-card flex-1 relative rounded-lg p-8 bg-no-repeat bg-cover bg-right"
        :style="{ backgroundImage: `url(${item.bgImage})` }"
      >
        <div class="flex justify-between items-end">
          <div class="flex flex-col">
            <!-- 标题 -->
            <div class="text-[16px] mb-2 font-bold">{{ item.name }}</div>
            <!-- 数量 -->
            <div class="text-[32px] font-bold mb-2" :style="{ color: item.countColor }">{{ item.count }}</div>
            <!-- 环比 -->
            <div class="flex items-center text-[12px]">
              <span class="text-[#000000E5] mr-1">环比</span>
              <div class="flex items-center py-1 px-3 rounded" :class="item.huanbi >= 0 ? 'bg-[#FFF0ED]' : 'bg-[#E3F9E9]'">
                 <img :src="item.huanbi >= 0 ? topJtIcon : bottomJtIcon" class="w-3 h-3" alt="" />
              <span :class="item.huanbi >= 0 ? 'text-[#F5222D]' : 'text-[#52C41A]'">{{ Math.abs(item.huanbi) }}%</span>
              </div>
            </div>
          </div>
          <!-- 图标 -->
          <img :src="item.icon" class="w-16 h-16" alt="" />
        </div>
      </div>
    </div>
    <!-- 柱状图区域 -->
    <div class="h-[300px] overflow-hidden px-3">
      <BarEcharts 
        ref="chartRef" 
        title="质控状态统计" 
        :x-axis-data="chartXAxisData" 
        :series="chartSeries" 
        @click="handleChartClick"
        width='80vw'
        height='300px'
      />
    </div>
    <!-- 相关信息区域 -->
    <div class="info-container flex-1 flex flex-col overflow-hidden min-h-0">
      <div class="px-3 pt-3 text-[14px] text-[#1A1A1A] font-semibold">相关信息</div>
      <div class="flex-1 flex flex-col overflow-hidden min-h-0">
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          <!-- 对比信息 -->
          <Dbxx v-if="activeTab === 'Dbxx'" ref="dbxxRef" :instrument-info="selectedInstrument" />
          <!-- 动态批号tabs -->
          <Ph v-else :key="activeTab" ref="phRef" :batch-info="currentBatchInfo" :instrument-info="selectedInstrument" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
// 背景图片
import bgWarning from "@/assets/image/bg_warning.png";
import bgError from "@/assets/image/bg_error.png";
import bgErrorWcl from "@/assets/image/bg_error_wcl.png";
import bgNouse from "@/assets/image/bg_nouse.png";
// 图标
import iconWarning from "@/assets/image/icon_warning.png";
import iconError from "@/assets/image/icon_error.png";
import iconErrorWcl from "@/assets/image/icon_error_wcl.png";
import iconNoUse from "@/assets/image/icon_no_use.png";
// 环比箭头
import topJtIcon from "@/assets/image/top_jt.png";
import bottomJtIcon from "@/assets/image/bottom_jt.png";
// 柱状图组件
import BarEcharts from "@/views/zk/echarts/Bar_echarts/Bar_echarts.vue";
// 相关信息组件
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";

const queryForm = reactive({
  jyz: "",
  yq: "",
  rq: "1"
});

// 图表引用
const chartRef = ref();
const dbxxRef = ref();
const phRef = ref();

// 选中的仪器信息（点击柱状图时设置）
const selectedInstrument = ref(null);

// 当前激活的tab
const activeTab = ref("Dbxx");

// 动态生成tabs：对比信息（固定） + 批号列表（动态）
const tabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据选中仪器的batchList动态生成批号tabs
  if (selectedInstrument.value?.batchList?.length) {
    selectedInstrument.value.batchList.forEach((batch) => {
      baseTabs.push({
        label: batch.batchName,
        name: batch.batchId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeTab.value === "Dbxx" || !selectedInstrument.value?.batchList) {
    return null;
  }
  return selectedInstrument.value.batchList.find(b => b.batchId === activeTab.value) || null;
});

// 柱状图数据
const chartXAxisData = ref(["仪器1", "仪器2-1", "仪器2-2", "仪器3"]);
const chartSeries = ref([
  { name: "在控", data: [23, 23, 23, 23] },
  { name: "警告", data: [18, 17, 18, 17] },
  { name: "失控", data: [15, 15, 15, 15] },
  { name: "未做质控", data: [11, 11, 11, 11] },
  { name: "无靶值标准差", data: [11, 11, 11, 11] }
]);

// 仪器数据（用于点击时获取批号列表）
const instrumentList = ref([
  { 
    id: "yq1",
    name: "仪器1", 
    batchList: [
      { batchId: "yq1_batch1", batchName: "仪器1-批号1-浓度", batchType: "high" },
      { batchId: "yq1_batch2", batchName: "仪器1-批号2-浓度", batchType: "medium" }
    ]
  },
  { 
    id: "yq2_1",
    name: "仪器2-1", 
    batchList: [
      { batchId: "yq2_1_batch1", batchName: "仪器2-1-批号1", batchType: "low" }
    ]
  },
  { 
    id: "yq2_2",
    name: "仪器2-2", 
    batchList: [
      { batchId: "yq2_2_batch1", batchName: "仪器2-2-批号1", batchType: "high" },
      { batchId: "yq2_2_batch2", batchName: "仪器2-2-批号2", batchType: "medium" },
      { batchId: "yq2_2_batch3", batchName: "仪器2-2-批号3", batchType: "low" }
    ]
  },
  { 
    id: "yq3",
    name: "仪器3", 
    batchList: [
      { batchId: "yq3_batch1", batchName: "仪器3-批号1", batchType: "high" }
    ]
  }
]);

// 柱状图点击事件（点击仪器名称）
const handleChartClick = (params) => {
  // 获取点击的仪器索引
  const dataIndex = params.dataIndex;
  if (dataIndex !== undefined && dataIndex >= 0 && instrumentList.value[dataIndex]) {
    selectedInstrument.value = instrumentList.value[dataIndex];
    activeTab.value = "Dbxx";
    // 刷新对比信息
    dbxxRef.value?.refreshTable?.();
  }
};

const cardData = ref([
  { 
    name: "警告", 
    count: 1, 
    huanbi: -35.1, 
    bgImage: bgWarning, 
    icon: iconWarning,
    countColor: "#1A1A1A"
  },
  { 
    name: "失控", 
    count: 0, 
    huanbi: 35.1, 
    bgImage: bgError, 
    icon: iconError,
    countColor: "#1A1A1A"
  },
  { 
    name: "失控未处理", 
    count: 0, 
    huanbi: 35.1, 
    bgImage: bgErrorWcl, 
    icon: iconErrorWcl,
    countColor: "#1A1A1A"
  },
  { 
    name: "未作质控仪器", 
    count: 3, 
    huanbi: -35.1, 
    bgImage: bgNouse, 
    icon: iconNoUse,
    countColor: "#1A1A1A"
  },
]);

//重置
const resetQuery = () => {
queryForm.jyz = ''
queryForm.rq = ''
}
</script>

<style scoped lang="scss">
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
.stat-card {
  min-height: 120px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}
.info-container {
  :deep(.el-tabs__nav) {
    padding: 0px 12px;
  }
}
</style>
