<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 弹框内-靶值标准差Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 功能区 -->
    <div class="flex align-center gap-3 mb-3">
      <!-- 计算方式选择 -->
      <div class="flex items-center gap-3">
        <el-radio-group v-model="calcType">
          <el-radio :value="1">采用计算靶值和计算标准差</el-radio>
          <el-radio :value="2">采用计算靶值和设定CV</el-radio>
        </el-radio-group>
      </div>

      <!-- 计算日期范围 -->
      <div class="flex items-center gap-2 flex-wrap">
        <span class="text-sm text-gray-600">计算日期范围:</span>
        <div class="!w-[350px] overflow-hidden">
          <el-date-picker v-model="calcDateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" />
        </div>
        <el-button type="primary" @click="handleCalc">计算</el-button>
        <div class="flex-1"></div>
      </div>
    </div>

    <!-- 表格 -->
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :data="tableData">
        <!-- 项目 -->
        <template #itemName="{ row }">
          <span>{{ row.itemName }}</span>
        </template>

        <!-- 简称 -->
        <template #itemShortName="{ row }">
          <span>{{ row.itemShortName }}</span>
        </template>

        <!-- 靶值 -->
        <template #targetValue="{ row }">
          <el-input v-model="row.targetValue" type="number" placeholder="请输入" />
        </template>

        <!-- 标准差 标准差 - 根据editType控制编辑状态 -->
        <template #standardDeviation="{ row }">
          <el-input v-model="row.standardDeviation" type="number" placeholder="请输入" step="0.01" :disabled="editType !== 1" />
        </template>

        <!-- CV -->
        <template #cv="{ row }">
          <el-input v-model="row.cv" type="number" placeholder="请输入" />
        </template>

        <!-- 特殊处理 -->
        <template #specialHandle="{ row }">
          <el-select v-model="row.specialHandleType" placeholder="请选择" class="w-full">
            <el-option label="正常判定" value="normal" />
            <el-option label="特殊处理" value="special" />
          </el-select>
        </template>
      </ShowTable>
    </div>

    <!-- 底部选项 -->
    <div class="flex items-center gap-4 mt-3 pt-3 border-t">
      <el-radio-group v-model="editType">
        <el-radio :value="1">编辑靶值与标准差</el-radio>
        <el-radio :value="2">编辑靶值与CV</el-radio>
      </el-radio-group>

      <el-checkbox v-model="excludeLostControl">失控数据不参与计算</el-checkbox>

      <div class="ml-auto flex gap-2">
        <el-button @click="handleCopyPrevious">复制上次批号设置值</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  phzbzc_calculateCv, //计算靶值标准差CV值
  phzbzc_getLastSettings //查询上次批号设置值
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  basicInfo: { type: Object, default: () => ({}) }
});

const tableRef = ref();

const calcType = ref(1); // 1-采用计算靶值和计算标准差, 2-采用计算靶值和设定CV
const calcDateRange = ref([]); // 计算日期范围
const editType = ref(1); // 1-编辑靶值与标准差, 2-编辑靶值与CV
const excludeLostControl = ref(false); // 失控数据不参与计算

// 列配置 - 固定列，不根据editType控制显隐
const columns = [
  { prop: "itemName", label: "项目", minWidth: 120 },
  { prop: "itemShortName", label: "简称", width: 100 },
  { prop: "targetValue", label: "靶值", width: 120 },
  { prop: "standardDeviation", label: "标准差", width: 120 },
  { prop: "cv", label: "CV", width: 100 },
  { prop: "specialHandle", label: "特殊处理", width: 150 }
];

// 表格数据（Mock）
const tableData = ref([
  {
    id: 1,
    itemName: "白细胞",
    itemShortName: "WBC",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 2,
    itemName: "红细胞",
    itemShortName: "RBC",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 3,
    itemName: "血红蛋白",
    itemShortName: "HGB",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 4,
    itemName: "血小板",
    itemShortName: "PLT",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 5,
    itemName: "中性粒细胞",
    itemShortName: "NEU",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 6,
    itemName: "淋巴细胞",
    itemShortName: "LYM",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  },
  {
    id: 7,
    itemName: "单核细胞",
    itemShortName: "MON",
    targetValue: "",
    standardDeviation: "",
    cv: "",
    specialHandleType: "normal"
  }
]);

/**
 * 计算 - 调接口返回tableRef的数据
 */
const handleCalc = async () => {
  if (!calcDateRange.value || calcDateRange.value.length !== 2) {
    ElMessage.warning("请选择计算日期范围");
    return;
  }

  try {
    // 组装计算请求参数
    const calcData = {
      items: tableData.value.map(item => ({
        itemId: item.itemId || item.id,
        setCv: item.cv || item.cvValue || 0
      })),
      startDate: calcDateRange.value[0],
      endDate: calcDateRange.value[1],
      calcMode: calcType.value, // 1-标准差，2-CV
      instrumentId: props.basicInfo?.instrumentId, // 需要从上级传入仪器ID
      includeOutOfControlData: !excludeLostControl.value
    };

    const res = await phzbzc_calculateCv(calcData);
    
    if (res.code === 200 && Array.isArray(res.data)) {
      // 更新表格数据
      tableData.value = tableData.value.map((item) => {
        const calcResult = res.data.find(r => r.itemId === (item.itemId || item.id));
        if (calcResult) {
          return {
            ...item,
            targetValue: calcResult.targetValue,
            standardDeviation: calcResult.standardDeviation || calcResult.stdDev,
            cv: calcResult.cv || calcResult.cvValue
          };
        }
        return item;
      });
      
      ElMessage.success("计算完成");
    } else {
      ElMessage.error(res.message || '计算失败');
    }
  } catch (error) {
    console.error("计算失败:", error);
    ElMessage.error("计算失败");
  }
};

/**
 * 复制上次批号设置值
 */
const handleCopyPrevious = () => {
  // TODO: 调用接口获取上次数据
  ElMessage.success("复制成功");
};

/**
 * 关闭 - 由父组件处理，这里不需要
 */
const handleClose = () => {
  // 清空数据逻辑由父组件处理
};
/**
 * 打开特殊处理编辑弹框
 */
const handleEditSpecialHandle = (row) => {
  dialogEditSpecialRef.value?.open(row);
};
/**
 * 获取数据（供父组件调用）
 */
const getData = () => {
  return {
    calcType: calcType.value,
    calcDateRange: calcDateRange.value,
    editType: editType.value,
    excludeLostControl: excludeLostControl.value,
    tableData: tableData.value
  };
};

/**
 * 加载数据（编辑时由父组件调用）
 */
const loadData = (data) => {
  if (data && Array.isArray(data)) {
    tableData.value = data;
  }
};

// 监听基本信息变化，初始化使用日期范围
watch(
  () => props.basicInfo?.dateRange,
  (newVal) => {
    if (newVal && newVal.length === 2 && !calcDateRange.value?.length) {
      calcDateRange.value = newVal;
    }
  },
  { immediate: true }
);

defineExpose({ getData, loadData });
</script>

<style scoped></style>
