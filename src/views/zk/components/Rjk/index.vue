<template>
  <div class="rjk flex flex-col flex-1 h-full overflow-hidden">
    <!-- 查询条件 -->
    <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3 flex-shrink-0">
      <div class="flex">
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">检验组</span>
          <el-select v-model="queryForm.groupId" placeholder="请选择" class="w-[180px]" clearable @change="handleQuery">
            <el-option v-for="(item, index) in jyzList" :key="index" :label="item.tname" :value="item.id" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">质控日期</span>
          <el-date-picker v-model="queryForm.date" type="date" placeholder="请选择日期" class="w-[180px]" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :clearable="false"  @change="handleQuery"/>
        </div>
        <!-- 查询 -->
        <!-- <el-button type="primary" @click="handleQuery">查询</el-button> -->
        <!-- 重置 -->
        <!-- <el-button plain @click="resetQuery">重置</el-button> -->
      </div>
    </div>
    <!-- 滚动区域 -->
    <el-scrollbar class="flex-1">
      <div class="scroll-content">
        <!-- 卡片区域 -->
        <div class="card-container flex gap-4 p-3">
          <div v-for="(item, index) in cardData" :key="index" class="stat-card flex-1 relative rounded-lg p-8 bg-no-repeat bg-cover bg-right" :style="{ backgroundImage: `url(${item.bgImage})` }">
            <div class="flex justify-between items-end">
              <div class="flex flex-col">
                <!-- 标题 -->
                <div class="text-[16px] mb-2 font-bold">{{ item.name }}</div>
                <!-- 数量 -->
                <div class="text-[32px] font-bold mb-2" :style="{ color: item.countColor }">{{ item.count }}</div>
                <!-- 环比 -->
                <!-- <div class="flex items-center text-[12px]">
                  <span class="text-[#000000E5] mr-1">环比</span>
                  <div class="flex items-center py-1 px-3 rounded" :class="item.huanbi >= 0 ? 'bg-[#FFF0ED]' : 'bg-[#E3F9E9]'">
                    <img :src="item.huanbi >= 0 ? topJtIcon : bottomJtIcon" class="w-3 h-3" alt="" />
                    <span :class="item.huanbi >= 0 ? 'text-[#F5222D]' : 'text-[#52C41A]'">{{ Math.abs(item.huanbi) }}%</span>
                  </div>
                </div> -->
              </div>
              <!-- 图标 -->
              <img :src="item.icon" class="w-16 h-16" alt="" />
            </div>
          </div>
        </div>
        <!-- 柱状图区域 -->
        <div class="h-[450px] overflow-hidden">
          <BarEcharts ref="chartRef" title="质控状态统计" :x-axis-data="chartXAxisData" :series="chartSeries" :default-index="chartDefaultIndex" @click="handleChartClick" />
        </div>
        <!-- 相关信息区域 -->
        <div class="info-container flex flex-col min-h-[400px]">
          <div class="px-3 pt-3 text-[14px] text-[#1A1A1A] font-semibold">相关信息</div>
          <div class="flex-1 flex flex-col">
            <div class="flex items-center">
              <el-tabs v-model="activeTab" class="flex-1">
                <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
              </el-tabs>
            </div>
            <div class="flex-1 min-h-[300px]">
              <!-- 对比信息 -->
              <Dbxx v-if="activeTab === 'Dbxx'" ref="dbxxRef" :instrument-info="selectedInstrument" :dynamic-headers="dynamicHeaders" :date="queryForm.date" />
              <!-- 动态批号tabs -->
              <Ph v-else :key="activeTab" ref="phRef" :batch-info="currentBatchInfo" :instrument-info="selectedInstrument" :date="queryForm.date" />
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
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
import {
  getInstrumentStatus, //仪器状态统计（柱状图上面的那四个矩形框）
  getInstrumentItemStats, //仪器项目数量统计（柱状图）
  getCompareInfoHeaders, //相关信息-表头(相关信息的动态表头和相关信息后面动态tab的取值)
  getCompareInfxoGroupDetail, //相关信息-动态tab的表格明细
  getCompareInfoGroupDetails, //相关信息-对比信息表格明细
  getCurrentUserCheckGroup //获取当前用户检验组
} from "@/api/server/zk/rjk.js";
// 获取当天日期
const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const queryForm = reactive({
  groupId: "",
  date: getToday()
});

// 图表引用
const chartRef = ref();
const dbxxRef = ref();
const phRef = ref();

// 选中的仪器信息（点击柱状图时设置）
const selectedInstrument = ref(null);

// 动态表头数据（传递给dbxx组件）
const dynamicHeaders = ref([]);

// 当前激活的tab
const activeTab = ref("Dbxx");

// 动态生成tabs：对比信息（固定） + 批号列表（动态）
const tabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据接口返回的dynamicHeaders动态生成批号tabs
  if (dynamicHeaders.value?.length) {
    dynamicHeaders.value.forEach((item) => {
      baseTabs.push({
        label: item.tableName,
        name: item.resultId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeTab.value === "Dbxx" || !dynamicHeaders.value?.length) {
    return null;
  }
  return dynamicHeaders.value.find((item) => item.resultId === activeTab.value) || null;
});

// 柱状图数据
const chartXAxisData = ref([]);
const chartSeries = ref([]);
// 柱状图默认选中索引（details有值的第一条数据）
const chartDefaultIndex = ref(0);

// 仪器数据（用于点击时获取批号列表）
const instrumentList = ref([]);

// 柱状图点击事件（点击仪器名称）
const handleChartClick = async (params) => {
  console.log("dianjier2erzs", params);
  console.log(instrumentList.value, "instrumentList.value");

  // 获取点击的仪器索引
  const dataIndex = params.dataIndex;
  if (dataIndex !== undefined && dataIndex >= 0 && instrumentList.value[dataIndex]) {
    selectedInstrument.value = instrumentList.value[dataIndex];
    // activeTab.value = "Dbxx";
    // 调用接口获取动态表头和tabs数据
    await getCompareHeaders(selectedInstrument.value.id);
    // 刷新对比信息
    dbxxRef.value?.refreshTable();
    phRef.value?.refreshTable();
  }
};

// 获取对比信息表头和动态tabs
const getCompareHeaders = async (instrumentId) => {
  try {
    const params = {
      instrumentId: instrumentId || null,
      date: queryForm.date || ""
    };
    const res = await getCompareInfoHeaders(params);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 直接使用接口返回的数据，不做转换
      dynamicHeaders.value = res.data;
    } else {
      dynamicHeaders.value = [];
    }
  } catch (error) {
    console.error("获取对比信息表头失败:", error);
    dynamicHeaders.value = [];
  }
};

// 卡片数据
const cardData = ref([
  {
    name: "警告仪器数量",
    count: 0,
    huanbi: 0,
    bgImage: bgWarning,
    icon: iconWarning,
    countColor: "#1A1A1A"
  },
  {
    name: "失控仪器数量",
    count: 0,
    huanbi: 0,
    bgImage: bgError,
    icon: iconError,
    countColor: "#1A1A1A"
  },
  {
    name: "失控未处理仪器数量",
    count: 0,
    huanbi: 0,
    bgImage: bgErrorWcl,
    icon: iconErrorWcl,
    countColor: "#1A1A1A"
  },
  {
    name: "未做质控仪器数量",
    count: 0,
    huanbi: 0,
    bgImage: bgNouse,
    icon: iconNoUse,
    countColor: "#1A1A1A"
  }
]);

// 获取仪器状态统计（卡片数据）
const getCardData = async () => {
  try {
    const params = {
      date: queryForm.date || "",
      groupId: queryForm.groupId || ""
    };
    const res = await getInstrumentStatus(params);
    if (res.code === 200 && res.data) {
      const data = res.data;
      // 更新卡片数据
      cardData.value[0].count = data.warningCount || 0;
      cardData.value[0].huanbi = parseFloat(data.warningRate) || 0;
      cardData.value[1].count = data.outOfControlCount || 0;
      cardData.value[1].huanbi = parseFloat(data.outOfControlRate) || 0;
      cardData.value[2].count = data.unprocessedCount || 0;
      cardData.value[2].huanbi = parseFloat(data.unprocessedRate) || 0;
      cardData.value[3].count = data.noQcCount || 0;
      cardData.value[3].huanbi = parseFloat(data.noQcRate) || 0;
    } else {
      // 接口返回失败时使用模拟数据,后面对完接口删掉这些相关的
      cardData.value[0].count = 0;
      cardData.value[0].huanbi = 0;
      cardData.value[1].count = 0;
      cardData.value[1].huanbi = 0;
      cardData.value[2].count = 0;
      cardData.value[2].huanbi = 0;
      cardData.value[3].count = 0;
      cardData.value[3].huanbi = 0;
    }
  } catch (error) {
    cardData.value[0].count = 0;
    cardData.value[0].huanbi = 0;
    cardData.value[1].count = 0;
    cardData.value[1].huanbi = 0;
    cardData.value[2].count = 0;
    cardData.value[2].huanbi = 0;
    cardData.value[3].count = 0;
    cardData.value[3].huanbi = 0;
  }
};

//查询
const handleQuery = () => {
  getCardData();
  getChartData();
};

//重置
const resetQuery = () => {
  queryForm.groupId = jyzList.value[0].id;
  queryForm.date = getToday();
  getCardData();
  getChartData();
};
//获取检验组下拉数据
const jyzList = ref([]);
const getjyzList = async () => {
  const res = await getCurrentUserCheckGroup({
    spcialtyType:1
  });
  if (res.code === 200) {
    jyzList.value = res.data || [];
    if (jyzList.value.length > 0) {
      queryForm.groupId = jyzList.value[0].id;
    }
  }
};
// 获取柱状图数据
const getChartData = async () => {
  try {
    const params = {
      date: queryForm.date || "",
      groupId: queryForm.groupId || ""
    };
    const res = await getInstrumentItemStats(params);
    if (res.code === 200 && res.data && res.data.length > 0) {
      const data = res.data;
      // 更新仪器列表
      instrumentList.value = data.map((item) => ({
        id: item.instrumentId,
        name: item.instrumentName,
        batchList: [] // 批号列表需要单独接口获取
      }));
      // 更新X轴数据（仪器名称）
      chartXAxisData.value = data.map((item) => item.instrumentName);
      // 更新柱状图系列数据 - 按仪器分组，每个仪器包含各状态数据
      chartSeries.value = data.map((item) => {
        // 取details数组第一个元素（如果有）
        const detail = item.details && item.details.length > 0 ? item.details[0] : {};
        return {
          name: item.instrumentName,
          yqId: item.instrumentId,
          data: [
            { label: "在控", value: detail.inControl || 0 },
            { label: "失控", value: detail.outOfControl || 0 },
            { label: "警告", value: detail.warning || 0 },
            { label: "未做质控", value: detail.notDoingQc || 0 },
            { label: "无靶值标准差", value: detail.noTargetValueSd || 0 }
          ]
        };
      });
      // 计算默认选中索引：找到 details 有值的第一条数据
      const firstValidIndex = data.findIndex((item) => {
        const detail = item.details && item.details.length > 0 ? item.details[0] : null;
        if (!detail) return false;
        // 判断 details 中是否有任意字段有值（大于0）
        return (detail.inControl || 0) > 0 || (detail.outOfControl || 0) > 0 || (detail.warning || 0) > 0 || (detail.notDoingQc || 0) > 0 || (detail.noTargetValueSd || 0) > 0;
      });
      chartDefaultIndex.value = firstValidIndex >= 0 ? firstValidIndex : 0;
      // 默认选中第一条有效数据，调用动态表头和刷新对比信息接口
      if (instrumentList.value.length > 0) {
        const defaultIndex = firstValidIndex >= 0 ? firstValidIndex : 0;
        selectedInstrument.value = instrumentList.value[defaultIndex];
        // activeTab.value = "Dbxx";
        await getCompareHeaders(selectedInstrument.value.id);
        dbxxRef.value?.refreshTable();
        phRef.value?.refreshTable();
      }
    } else {
      //获取失败，置空
      instrumentList.value = [];
      chartXAxisData.value = [];
      chartSeries.value = [];
      chartDefaultIndex.value = 0;
      dynamicHeaders.value = [];
      selectedInstrument.value = null;
      activeTab.value = "Dbxx";
      dbxxRef.value?.refreshTable(true);
      phRef.value?.refreshTable(true);
    }
  } catch (error) {
    //获取失败，置空
    instrumentList.value = [];
    chartXAxisData.value = [];
    chartSeries.value = [];
    chartDefaultIndex.value = 0;
    dynamicHeaders.value = [];
    selectedInstrument.value = null;
    activeTab.value = "Dbxx";
    dbxxRef.value?.refreshTable(true);
    phRef.value?.refreshTable(true);

  }
};

onMounted(async () => {
  // 先获取检验组列表并设置默认值，再调用其他接口
  await getjyzList();
  getCardData();
  getChartData();
});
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
