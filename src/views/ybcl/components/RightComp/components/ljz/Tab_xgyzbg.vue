<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-26 09:44:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 16:17:31
 * @FilePath: \lis_web\src\views\ybcl\components\RightComp\components\ljz\Tab_xgyzbg.vue
 * @Description: 相关医嘱报告
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <!-- 左侧：医嘱列表 -->
    <div class="flex-1 h-full overflow-hidden flex flex-col min-h-0 p-[12px]">
      <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :data="leftTableData" :highlight-current-row="true" :pagination-is-show="true" @handleCurrentChange="onLeftRowClick">
        <template #sampleTubeName="{ row }">
          <el-tag class="w-full" :color="row.sampleTubeColor" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- 右侧：报告详情 -->
    <div v-if="!isCollapsed" class="h-full flex flex-col min-h-0 transition-all duration-300 p-[12px]" :class="isCollapsed ? 'w-0' : 'w-[45%]'" style="border-left: 1px solid #e5e6eb">
      <!-- 标题栏 -->
      <div class="flex items-center justify-between py-[12px] border-b border-[#e5e6eb]">
        <div class="text-sm font-semibold text-gray-700">
          {{ selectedRow?.yzmc || "报告详情" }}
        </div>
        <el-icon class="cursor-pointer text-gray-600 hover:text-primary transition-colors" :size="18" @click="toggleCollapse">
          <Expand v-if="!isCollapsed" />
          <Fold v-else />
        </el-icon>
      </div>

      <!-- 详情表格 -->
      <div class="flex-1 min-h-0">
        <ShowTable ref="rightTableRef" class="flex-1" :columns="rightColumns" :data="rightTableData" :pagination-is-show="false" :index-type="true" />
      </div>
    </div>

    <!-- 收起状态的展开按钮 -->
    <div v-else class="flex items-center justify-center w-10 border border-[#e5e6eb] rounded-md cursor-pointer hover:bg-gray-50 transition-colors" @click="toggleCollapse">
      <el-icon class="text-gray-600" :size="18">
        <Fold />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from "vue";
import { Fold, Expand } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { http } from "@/api/index";

const props = defineProps({
  sampleData: { type: Object, default: null }
});

const leftTableRef = ref(null);
const rightTableRef = ref(null);
const leftTableData = ref([]);
const rightTableData = ref([]);
const selectedRow = ref(null);
const isCollapsed = ref(false);

// 左侧表格列配置
const leftColumns = [
  { prop: "sampleStatus", label: "检验状态", minWidth: 120, showOverflowTooltip: true },
  { prop: "auditTime", label: "审核时间", minWidth: 100 },
  { prop: "auditUser", label: "审核者", minWidth: 120 },
  { prop: "sampleType", label: "分管类型", minWidth: 120 },
  { prop: "sampleType", label: "样本类型", minWidth: 120 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "barcodeNo", label: "条码号", minWidth: 180 },
  { prop: "urgentFlag", label: "急", minWidth: 180 },
  { prop: "applyItem", label: "申请项目", minWidth: 180 },
  { prop: "inspectGroup", label: "检验组", minWidth: 180 },
  { prop: "amount", label: "金额", minWidth: 180 },
  { prop: "sampleTime", label: "采样时间", minWidth: 180 },
  { prop: "sendTime", label: "送检时间", minWidth: 180 },
  { prop: "orderTime", label: "医嘱时间", minWidth: 180 },
  { prop: "orderDept", label: "下嘱科室", minWidth: 180 },
  { prop: "orderDoctor", label: "下嘱医师", minWidth: 180 },
  { prop: "orderNo", label: "申请单号", minWidth: 180 },
  { prop: "registerNo", label: "登记号", minWidth: 180 },
  { prop: "ward", label: "病区", minWidth: 180 },
  { prop: "bedNo", label: "床号", minWidth: 180 },
  { prop: "age", label: "年龄", minWidth: 180 },
  { prop: "visitType", label: "就诊类型", minWidth: 180 },
  { prop: "contact", label: "联系电话", minWidth: 180 },
  { prop: "diagnosis", label: "诊断", minWidth: 180 }
];

// 右侧表格列配置
const rightColumns = [
  { prop: "shortName", label: "缩写", minWidth: 120, showOverflowTooltip: true },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "result", label: "结果", minWidth: 100 },
  { prop: "repeatResult", label: "复查结果", minWidth: 80 },
  { prop: "warning", label: "提示", minWidth: 80 },
  { prop: "referenceRange", label: "参考范围", minWidth: 80 },
  { prop: "unit", label: "单位", minWidth: 80 },
  { prop: "dangerRange", label: "危急值范围", minWidth: 80 },
  { prop: "instrumentName", label: "（显示仪器名称）", minWidth: 80 }
];

// 切换展开/收起
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  if (!row) return;
  selectedRow.value = row;
  loadRightTableData(row);
};

// 清空数据
const clearAllData = () => {
  leftTableData.value = [];
  rightTableData.value = [];
  selectedRow.value = null;
};

// 默认选中第一行
const selectFirstRow = async () => {
  if (leftTableData.value.length === 0) {
    clearAllData();
    return;
  }

  await nextTick();
  const firstRow = leftTableData.value[0];
  leftTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  selectedRow.value = firstRow;
  await loadRightTableData(firstRow);
};

// 加载左侧表格数据
const loadLeftTableData = async () => {
  if (!props.sampleData) {
    clearAllData();
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  leftTableData.value = [
    { 
      id: 1, 
      sampleStatus: '已审核', 
      auditTime: '2024-01-20 14:30', 
      auditUser: '张三', 
      sampleType: '血液检验',
      sampleNo: 'S20240120001',
      barcodeNo: 'BC20240120001',
      urgentFlag: true,
      applyItem: '血常规+生化全项',
      inspectGroup: '检验组A',
      amount: '150.00',
      sampleTime: '2024-01-20 08:00',
      sendTime: '2024-01-20 08:30',
      orderTime: '2024-01-20 07:45',
      orderDept: '内科',
      orderDoctor: '李医生',
      orderNo: 'SQ2024012000001',
      registerNo: 'R2024012000001',
      ward: '内科病区',
      bedNo: '101',
      age: '45岁',
      visitType: '住院',
      contact: '13800138000',
      diagnosis: '高血压'
    },
    { 
      id: 2, 
      sampleStatus: '待审核', 
      auditTime: '', 
      auditUser: '', 
      sampleType: '血液检验',
      sampleNo: 'S20240120002',
      barcodeNo: 'BC20240120002',
      urgentFlag: false,
      applyItem: '血常规',
      inspectGroup: '检验组B',
      amount: '80.00',
      sampleTime: '2024-01-20 09:00',
      sendTime: '2024-01-20 09:30',
      orderTime: '2024-01-20 08:45',
      orderDept: '外科',
      orderDoctor: '王医生',
      orderNo: 'SQ2024012000002',
      registerNo: 'R2024012000002',
      ward: '外科病区',
      bedNo: '205',
      age: '32岁',
      visitType: '门诊',
      contact: '13900139000',
      diagnosis: '骨折'
    },
    { 
      id: 3, 
      sampleStatus: '已审核', 
      auditTime: '2024-01-20 15:00', 
      auditUser: '赵六', 
      sampleType: '尿液检验',
      sampleNo: 'S20240120003',
      barcodeNo: 'BC20240120003',
      urgentFlag: false,
      applyItem: '尿常规',
      inspectGroup: '检验组A',
      amount: '50.00',
      sampleTime: '2024-01-20 10:00',
      sendTime: '2024-01-20 10:30',
      orderTime: '2024-01-20 09:45',
      orderDept: '儿科',
      orderDoctor: '刘医生',
      orderNo: 'SQ2024012000003',
      registerNo: 'R2024012000003',
      ward: '儿科病区',
      bedNo: '310',
      age: '8岁',
      visitType: '住院',
      contact: '13700137000',
      diagnosis: '肺炎'
    }
  ];
  await selectFirstRow();
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request("post", "/ybcl/xgyzbg/list", {
      data: {
        ybh: props.sampleData.ybh
      }
    });

    if (response.code === 200 && response.data) {
      leftTableData.value = Array.isArray(response.data) ? response.data : [];
      await selectFirstRow();
    } else {
      clearAllData();
    }
  } catch (error) {
    console.error("加载医嘱列表失败:", error);
    clearAllData();
  }
};

// 加载右侧表格数据
const loadRightTableData = async (row) => {
  if (!row) {
    rightTableData.value = [];
    return;
  }

  // ==================== Mock数据（联调时删除） ====================
  rightTableData.value = [
    { 
      id: 1, 
      shortName: 'WBC', 
      itemName: '白细胞计数', 
      result: '6.5', 
      repeatResult: '', 
      warning: '↑', 
      referenceRange: '3.5-9.5', 
      unit: '10^9/L',
      dangerRange: '<2.0 或 >20.0',
      instrumentName: '血球分析仪-01'
    },
    { 
      id: 2, 
      shortName: 'RBC', 
      itemName: '红细胞计数', 
      result: '4.8', 
      repeatResult: '', 
      warning: '', 
      referenceRange: '4.3-5.8', 
      unit: '10^12/L',
      dangerRange: '<2.5 或 >7.0',
      instrumentName: '血球分析仪-01'
    },
    { 
      id: 3, 
      shortName: 'HGB', 
      itemName: '血红蛋白', 
      result: '145', 
      repeatResult: '', 
      warning: '', 
      referenceRange: '130-175', 
      unit: 'g/L',
      dangerRange: '<60 或 >200',
      instrumentName: '血球分析仪-01'
    },
    { 
      id: 4, 
      shortName: 'PLT', 
      itemName: '血小板计数', 
      result: '220', 
      repeatResult: '', 
      warning: '', 
      referenceRange: '125-350', 
      unit: '10^9/L',
      dangerRange: '<30 或 >800',
      instrumentName: '血球分析仪-01'
    },
    { 
      id: 5, 
      shortName: 'NEUT%', 
      itemName: '中性粒细胞百分比', 
      result: '65.2', 
      repeatResult: '', 
      warning: '', 
      referenceRange: '40-75', 
      unit: '%',
      dangerRange: '',
      instrumentName: '血球分析仪-01'
    }
  ];
  return;
  // ==================== Mock数据结束 ====================

  try {
    const response = await http.request("post", "/ybcl/xgyzbg/detail", {
      data: {
        yzid: row.id
      }
    });

    if (response.code === 200 && response.data) {
      rightTableData.value = Array.isArray(response.data) ? response.data : [];
    }
  } catch (error) {
    console.error("加载报告详情失败:", error);
    rightTableData.value = [];
  }
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadLeftTableData();
  } else {
    clearAllData();
  }
};

// 监听 sampleData 变化
watch(
  () => props.sampleData,
  () => initData(),
  { deep: true }
);

onMounted(() => {
  initData();
});
</script>

<style scoped lang="scss"></style>
